import "../lib/Library.js" as Library
import "../lib/State.js" as StateModel
import QtQuick
import Quickshell
import Quickshell.Io
import "../lib/Session.js" as Session

QtObject {
    id: root

    property var state: StateModel.defaultState(new Date())
    property bool loaded: false
    property bool progressReady: false
    property bool personalReady: false
    property bool personalFilePresent: false
    property var stagedProgress: ({})
    property var stagedPersonalEntries: []
    property bool pendingSave: false
    property bool personalDirty: false
    property var savingPersonalEntries: null
    property string savingProgressText: ""
    property string savingPersonalText: ""
    property string savedProgressText: ""
    property int failedSaveAttempts: 0
    readonly property int saveDebounceMs: 750
    readonly property string statePath: Quickshell.statePath("omarchy-zikr-state.json")
    readonly property string personalPath: Quickshell.statePath("omarchy-zikr-personal.json")
    property FileView stateFile
    property FileView personalFile
    property Timer saveTimer

    function apply(value, persist) {
        var personalChanged = state.personalEntries !== value.personalEntries;
        state = value;
        Session.publishState(state);
        loaded = true;
        if (persist !== false) {
            personalDirty = personalDirty || personalChanged;
            pendingSave = true;
            failedSaveAttempts = 0;
            saveTimer.interval = personalDirty ? 0 : root.saveDebounceMs;
            saveTimer.restart();
        }
    }

    function latestState() {
        return Session.currentState(state);
    }

    function syncSharedState() {
        var shared = latestState();
        if (shared === state)
            return ;

        state = shared;
        loaded = true;
    }

    function progressText(value) {
        var progress = Object.assign({}, value, { personalEntries: [] });
        return JSON.stringify(progress, null, 2) + "\n";
    }

    function personalText(value) {
        return Library.personalBackupText(value) + "\n";
    }

    function adoptSharedState() {
        var shared = Session.currentState(null);
        if (!shared)
            return false;
        state = shared;
        loaded = true;
        progressReady = true;
        personalReady = true;
        savedProgressText = progressText(shared);
        personalDirty = false;
        return true;
    }

    function finishLoad() {
        if (loaded || !progressReady || !personalReady)
            return ;
        var legacyEntries = Array.isArray(stagedProgress.personalEntries)
            ? stagedProgress.personalEntries : [];
        var entries = personalFilePresent ? stagedPersonalEntries : legacyEntries;
        var combined = Object.assign({}, stagedProgress, { personalEntries: entries });
        apply(StateModel.normalizeState(combined, new Date()), false);
        savedProgressText = progressText(state);
        personalDirty = false;
        if (!personalFilePresent && legacyEntries.length > 0) {
            savedProgressText = "";
            personalDirty = true;
            pendingSave = true;
            saveTimer.interval = 0;
            saveTimer.restart();
        }
    }

    function loadProgress(raw) {
        if (loaded) {
            syncSharedState();
            return ;
        }
        if (adoptSharedState())
            return ;
        var payload = String(raw || "");
        if (payload.length > 256 * 1024) {
            console.warn("Zikr: ignored oversized state file");
        } else if (payload.trim() !== "") {
            try {
                stagedProgress = JSON.parse(payload);
            } catch (error) {
                console.warn("Zikr: ignored malformed state file");
            }
        }
        progressReady = true;
        finishLoad();
    }

    function loadPersonal(raw, present) {
        if (loaded) {
            syncSharedState();
            return ;
        }
        if (adoptSharedState())
            return ;
        var payload = String(raw || "");
        if (present && payload.trim() !== "") {
            var parsed = Library.parsePersonalBackup(payload);
            if (parsed.ok) {
                stagedPersonalEntries = parsed.entries;
                personalFilePresent = true;
            } else {
                console.warn("Zikr: ignored malformed personal library");
            }
        }
        personalReady = true;
        finishLoad();
    }

    function flush() {
        if (!pendingSave || savingProgressText !== "" || savingPersonalText !== "")
            return ;

        var shared = latestState();
        if (shared !== state)
            state = shared;

        if (personalDirty) {
            var libraryValue = personalText(shared);
            savingPersonalEntries = shared.personalEntries;
            savingPersonalText = libraryValue;
            personalFile.setText(libraryValue);
            return ;
        }

        var progressValue = progressText(shared);
        pendingSave = false;
        if (progressValue === savedProgressText)
            return ;
        savingProgressText = progressValue;
        stateFile.setText(progressValue);
    }

    function saveFailed(kind) {
        pendingSave = true;
        if (kind === "personal") {
            savingPersonalEntries = null;
            savingPersonalText = "";
        } else {
            savingProgressText = "";
        }
        failedSaveAttempts++;
        if (failedSaveAttempts <= 3) {
            saveTimer.interval = 250 * Math.pow(2, failedSaveAttempts - 1);
            saveTimer.restart();
        }
        console.warn("Zikr: could not save " + (kind === "personal" ? "personal library" : "progress"));
    }

    Component.onDestruction: root.flush()

    stateFile: FileView {
        path: root.statePath
        atomicWrites: true
        printErrors: false
        onLoaded: root.loadProgress(text())
        onLoadFailed: root.loadProgress("")
        onSaved: {
            root.savedProgressText = root.savingProgressText;
            root.savingProgressText = "";
            root.failedSaveAttempts = 0;
            if (root.pendingSave) root.flush();
        }
        onSaveFailed: function(error) { root.saveFailed("progress"); }
    }

    personalFile: FileView {
        path: root.personalPath
        atomicWrites: true
        printErrors: false
        onLoaded: root.loadPersonal(text(), true)
        onLoadFailed: root.loadPersonal("", false)
        onSaved: {
            if (root.latestState().personalEntries === root.savingPersonalEntries)
                root.personalDirty = false;
            root.savingPersonalEntries = null;
            root.savingPersonalText = "";
            root.failedSaveAttempts = 0;
            root.pendingSave = true;
            root.flush();
        }
        onSaveFailed: function(error) { root.saveFailed("personal"); }
    }

    saveTimer: Timer {
        interval: root.saveDebounceMs
        repeat: false
        onTriggered: root.flush()
    }

}

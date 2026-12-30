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
    property bool loadFailed: false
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

    function apply(value) {
        if (!loaded)
            return;

        var personalChanged = state.personalEntries !== value.personalEntries;
        state = value;
        Session.publishState(state);
        personalDirty = personalDirty || personalChanged;
        pendingSave = true;
        failedSaveAttempts = 0;
        saveTimer.interval = personalDirty ? 0 : root.saveDebounceMs;
        saveTimer.restart();
    }

    function latestState() {
        return Session.currentState(state);
    }

    function syncSharedState() {
        if (loaded)
            state = latestState();
    }

    function progressText(value) {
        var progress = Object.assign({}, value, { personalEntries: [] });
        return JSON.stringify(progress, null, 2) + "\n";
    }

    function personalText(value) {
        return Library.personalBackupText(value) + "\n";
    }

    function blockSaves() {
        loaded = false;
        loadFailed = true;
        saveTimer.stop();
        personalDirty = false;
        pendingSave = false;
    }

    function retryLoad() {
        if (loaded || reader.running)
            return;
        loadFailed = false;
        reader.running = true;
    }

    function finishLoad(output) {
        // Check both files before accepting shared state or migrating legacy entries.
        var progress, personal, combined;
        try {
            const files = JSON.parse(output);
            if (!Array.isArray(files) || files.length !== 2)
                throw new Error("incomplete read");
            progress = files[0] === null ? StateModel.defaultState(new Date()) : JSON.parse(files[0]);
            if (!StateModel.validStoredProgress(progress))
                throw new Error("invalid progress");
            personal = files[1] === null ? null : Library.parsePersonalBackup(files[1]);
            if (personal && !personal.ok)
                throw new Error("invalid personal library");
            if (personal)
                progress.personalEntries = personal.entries;
            combined = StateModel.normalizeState(progress, new Date());
        } catch (error) {
            Session.blockSaves();
            console.warn("Zikr: invalid saved data. Saving disabled until recovery.");
            return;
        }

        const shared = Session.currentState(null);
        state = shared || Session.publishState(combined);
        savedProgressText = progressText(state);
        loaded = true;
        if (!shared && !personal && state.personalEntries.length > 0) {
            savedProgressText = "";
            personalDirty = true;
            pendingSave = true;
            saveTimer.interval = 0;
            saveTimer.restart();
        }
    }

    function flush() {
        if (!loaded || !pendingSave || savingProgressText !== "" || savingPersonalText !== "")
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

    Component.onCompleted: {
        Session.registerStore(root);
        root.retryLoad();
    }
    Component.onDestruction: {
        root.flush();
        Session.unregisterStore(root);
    }

    property Process reader: Process {
        command: ["/usr/bin/python3", "-I", "-S",
            decodeURIComponent(Qt.resolvedUrl("read_state.py").toString().replace(/^file:\/\//, "")),
            root.statePath, root.personalPath]
        stdout: StdioCollector { id: output; waitForEnd: true }
        onExited: function(code, status) {
            if (root.loadFailed)
                return;
            if (code === 0 && status === 0)
                root.finishLoad(output.text);
            else
                Session.blockSaves();
        }
        // A failed start has no exited signal. Check after normal exit handling.
        onRunningChanged: {
            if (!running) Qt.callLater(function() {
                if (!reader.running && !root.loaded && !root.loadFailed)
                    Session.blockSaves();
            });
        }
    }

    // FileView has no read limit. Use it only for atomic writes.
    stateFile: FileView {
        preload: false
        path: root.loaded ? root.statePath : ""
        atomicWrites: true
        printErrors: false
        onSaved: {
            root.savedProgressText = root.savingProgressText;
            root.savingProgressText = "";
            root.failedSaveAttempts = 0;
            if (root.pendingSave) root.flush();
        }
        onSaveFailed: function(error) { root.saveFailed("progress"); }
    }

    personalFile: FileView {
        preload: false
        path: root.loaded ? root.personalPath : ""
        atomicWrites: true
        printErrors: false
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

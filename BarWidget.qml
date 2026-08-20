import "lib/Model.js" as Model
import QtQuick
import Quickshell
import Quickshell.Io
import "lib/Session.js" as Session
import "state" as State
import qs.Commons
import qs.Ui

BarWidget {
    id: root

    property date now: new Date()
    readonly property var settingDefaults: Model.settingsDefaults()
    readonly property string language: Model.normalizeLanguage(setting("language", settingDefaults.language), Qt.locale().name)
    readonly property string numerals: Model.normalizeNumerals(setting("numerals", settingDefaults.numerals))
    readonly property string collection: Model.normalizeCollection(setting("collection", settingDefaults.collection))
    readonly property string order: Model.normalizeOrder(setting("order", settingDefaults.order))
    readonly property string barFormat: Model.normalizeBarFormat(setting("barFormat", settingDefaults.barFormat))
    readonly property int maxCharacters: Model.clampInteger(setting("maxCharacters", settingDefaults.maxCharacters), 12, 160, settingDefaults.maxCharacters)
    readonly property bool showContext: Model.booleanValue(setting("showContext", settingDefaults.showContext), settingDefaults.showContext)
    readonly property int intervalMs: Model.intervalMilliseconds(setting("interval", settingDefaults.interval))
    readonly property bool pauseWhileOpen: Model.booleanValue(setting("pauseWhileOpen", settingDefaults.pauseWhileOpen), settingDefaults.pauseWhileOpen)
    readonly property bool showCounter: Model.booleanValue(setting("showCounter", settingDefaults.showCounter), settingDefaults.showCounter)
    readonly property string configuredFont: String(setting("fontFamily", settingDefaults.fontFamily))
    readonly property string configuredArabicFont: String(setting("arabicFontFamily", settingDefaults.arabicFontFamily))
    readonly property var state: stateStore.state
    readonly property string dayKey: Model.dateKey(now)
    readonly property var currentEntry: Model.currentEntry(state, collection, now)
    readonly property int currentCount: Model.entryCount(state, currentEntry)
    readonly property bool paused: state && state.paused === true
    readonly property string automaticPeriod: Model.automaticPeriod(now)
    readonly property bool opened: panelLoader.item ? panelLoader.item.opened === true : false
    readonly property bool popoutSwitchClosing: panelLoader.item ? panelLoader.item.popoutSwitchClosing === true : false
    readonly property real openPanelIndicatorWidth: barLabel.visible ? barLabel.implicitWidth : 0
    readonly property real openPanelIndicatorHeight: Math.max(Style.space(10), Math.round(Style.bar.iconSlot * 0.55))
    readonly property string baseText: Model.barContent(currentEntry, barFormat, language)
    readonly property string contextText: showContext && barFormat !== "Chapter" && barFormat !== "Compact" ? Model.contextLabel(currentEntry, language) : ""
    readonly property string counterText: currentEntry ? Model.progressText(currentCount, currentEntry.repeatCount, language, numerals) : ""
    readonly property string counterSuffix: showCounter && currentEntry && currentEntry.repeatCount > 1 ? counterText : ""
    readonly property string emptyCollectionText: collection === "Personal"
        ? Model.text("addPersonal", language)
        : Model.text(collection === "Favorites" ? "noFavorites" : "noResults", language)
    readonly property string horizontalText: currentEntry
        ? Model.composeBarText(baseText, contextText, counterSuffix, maxCharacters)
        : Model.composeBarText(emptyCollectionText, "", "", maxCharacters)
    readonly property string verticalText: currentEntry
        ? (language === "ar" ? "ذِكر" : "Zikr")
            + (showCounter && currentEntry.repeatCount > 1 ? "\n" + counterText : "")
        : "+"
    readonly property string contentFont: configuredFont !== "" ? configuredFont : (bar ? bar.fontFamily : Style.font.family)
    readonly property string arabicFont: configuredArabicFont !== "" ? configuredArabicFont : "Noto Naskh Arabic"
    readonly property string barTextFont: configuredFont !== "" ? configuredFont : (Model.containsArabic(horizontalText) ? "Noto Sans Arabic" : contentFont)

    function commit(nextState) {
        var latest = stateStore.latestState();
        if (nextState === latest)
            return ;

        stateStore.apply(nextState, true);
        root.broadcast("syncSharedState");
    }

    function syncSharedState() {
        stateStore.syncSharedState();
    }

    function next() {
        commit(Model.nextEntryState(stateStore.latestState(), collection, order, new Date()));
    }

    function previous() {
        commit(Model.previousEntryState(stateStore.latestState(), collection, order, new Date()));
    }

    function selectEntry(id) {
        commit(Model.selectEntryState(stateStore.latestState(), id, new Date()));
    }

    function toggleFavorite() {
        if (!currentEntry)
            return ;

        var nextState = Model.toggleFavoriteState(stateStore.latestState(), currentEntry.id, new Date());
        if (collection === "Favorites")
            nextState = Model.ensureCurrent(nextState, collection, order, new Date());

        commit(nextState);
    }

    function count() {
        if (!currentEntry)
            return ;

        commit(Model.incrementCountState(stateStore.latestState(), currentEntry, new Date()));
    }

    function togglePaused() {
        commit(Model.togglePausedState(stateStore.latestState(), new Date()));
    }

    function copyCurrent() {
        if (!currentEntry)
            return ;

        var value = currentEntry.arabic;
        if (language === "en" && currentEntry.translation)
            value += "\n\n" + currentEntry.translation;

        var source = language === "en" && currentEntry.sourceEn ? currentEntry.sourceEn : currentEntry.sourceAr;
        if (source)
            value += "\n\n" + source;
        Quickshell.clipboardText = value;
    }

    function savePersonalEntry(id, values) {
        var latest = stateStore.latestState();
        var nextState = Model.savePersonalEntryState(latest, id, values, new Date());
        if (nextState === latest)
            return "";

        var requested = Model.entryById(id, nextState);
        var savedId = Model.isPersonalEntry(requested)
            ? requested.id : nextState.personalEntries[nextState.personalEntries.length - 1].id;
        commit(nextState);
        return savedId;
    }

    function deletePersonalEntry(id) {
        var latest = stateStore.latestState();
        var nextState = Model.deletePersonalEntryState(latest, id, new Date());
        if (nextState === latest)
            return false;

        nextState = Model.ensureCurrent(nextState, collection, order, new Date());
        commit(nextState);
        return true;
    }

    function copyPersonalBackup() {
        Quickshell.clipboardText = Model.personalBackupText(stateStore.latestState());
        return stateStore.latestState().personalEntries.length;
    }

    function importPersonalBackup(raw) {
        var result = Model.importPersonalBackupState(stateStore.latestState(), raw, new Date());
        if (!result.ok)
            return result;

        result.state = Model.ensureCurrent(result.state, collection, order, new Date());
        commit(result.state);
        return result;
    }

    function open() {
        if (panelLoader.item)
            panelLoader.item.open();

    }

    function openLibrary() {
        if (panelLoader.item)
            panelLoader.item.openLibrary();

    }

    function openPersonal() {
        if (panelLoader.item)
            panelLoader.item.openPersonalEditor(null);

    }

    function openEmptyCollection() {
        if (!panelLoader.item)
            return;
        if (collection === "Personal") {
            panelLoader.item.openPersonalEditor(null);
            return;
        }
        panelLoader.item.libraryFilter = collection === "Favorites" ? "Favorites" : "All";
        panelLoader.item.openLibrary();
    }

    function close() {
        if (panelLoader.item)
            panelLoader.item.close();

    }

    function togglePanel() {
        if (panelLoader.item)
            panelLoader.item.toggle();

    }

    function closeForPopoutSwitch() {
        if (panelLoader.item)
            panelLoader.item.closeForPopoutSwitch();

    }

    function persistSettings(values) {
        var entry = {
            "id": root.moduleName
        };
        for (var existing in root.settings) if (existing !== "id") {
            entry[existing] = root.settings[existing];
        }
        for (var key in values)
            entry[key] = values[key];
        var effectiveLanguage = Model.normalizeLanguage(entry.language, Qt.locale().name);
        if (effectiveLanguage !== "en"
                && (entry.barFormat === "Translation" || entry.barFormat === "Both"))
            entry.barFormat = "Arabic";
        root.settings = entry;
        if (root.bar && root.bar.shell && typeof root.bar.shell.updateEntryInline === "function")
            root.bar.shell.updateEntryInline(root.moduleName, entry);

    }

    function syncCollection() {
        var latest = stateStore.latestState();
        var nextState = Model.ensureCurrent(latest, collection, order, new Date());
        if (JSON.stringify(nextState) !== JSON.stringify(latest))
            commit(nextState);

    }

    function injectPanel() {
        var target = panelLoader.item;
        if (!target)
            return ;

        if ("bar" in target)
            target.bar = root.bar;

        if ("settings" in target)
            target.settings = root.settings;

        if ("anchorItem" in target)
            target.anchorItem = button;

        if ("hostWidget" in target)
            target.hostWidget = root;

    }

    moduleName: "io.github.randazraik.zikr"
    implicitWidth: button.implicitWidth
    implicitHeight: button.implicitHeight
    onBarChanged: injectPanel()
    onSettingsChanged: injectPanel()
    onOpenedChanged: Session.setPanelOpen(root, opened)
    onCollectionChanged: Qt.callLater(syncCollection)
    onOrderChanged: Qt.callLater(syncCollection)
    onDayKeyChanged: Qt.callLater(syncCollection)
    onAutomaticPeriodChanged: {
        if (collection === "Automatic")
            syncCollection();

    }
    Component.onDestruction: Session.setPanelOpen(root, false)

    State.StateStore {
        id: stateStore
    }

    Connections {
        function onLoadedChanged() {
            if (stateStore.loaded)
                Qt.callLater(root.syncCollection);

        }

        target: stateStore
    }

    SystemClock {
        id: clock

        precision: SystemClock.Minutes
        onDateChanged: root.now = date
    }

    Timer {
        interval: Math.max(1000, root.intervalMs)
        running: stateStore.loaded && root.intervalMs > 0 && !root.paused
        repeat: true
        onTriggered: {
            if (root.pauseWhileOpen && Session.anyPanelOpen())
                return ;

            var bucket = root.intervalMs + ":" + Math.floor(Date.now() / root.intervalMs);
            if (Session.claimAutomaticAdvance(bucket))
                root.next();

        }
    }

    Loader {
        id: panelLoader

        active: true
        source: Qt.resolvedUrl("ui/Panel.qml")
        visible: false
        onLoaded: {
            root.injectPanel();
            Qt.callLater(root.injectPanel);
        }
    }

    IpcHandler {
        function open() {
            root.open();
        }

        function close() {
            root.close();
        }

        function show() {
            root.open();
        }

        function library() {
            root.openLibrary();
        }

        function personal() {
            root.openPersonal();
        }

        function hide() {
            root.close();
        }

        function toggle() {
            root.togglePanel();
        }

        function next() {
            root.next();
        }

        function previous() {
            root.previous();
        }

        function count() {
            root.count();
        }

        function pause() {
            if (!root.paused)
                root.togglePaused();

        }

        function resume() {
            if (root.paused)
                root.togglePaused();

        }

        function copy() {
            root.copyCurrent();
        }

        target: "io.github.randazraik.zikr"
    }

    WidgetButton {
        id: button

        anchors.fill: parent
        bar: root.bar
        text: ""
        labelVisible: false
        hasVisualContent: true
        fixedWidth: root.vertical ? -1 : Math.max(12, barLabel.implicitWidth + button.scaledHorizontalMargin * 2)
        fixedHeight: root.vertical ? Style.bar.iconSlot * (root.showCounter && root.currentEntry && root.currentEntry.repeatCount > 1 ? 2 : 1) : -1
        horizontalMargin: 8.75
        verticalPadding: 8.75
        fontFamily: root.barTextFont
        dimmed: root.paused
        tooltipText: root.currentEntry
            ? (Model.isPersonalEntry(root.currentEntry)
                ? Model.text("personalBadge", root.language)
                : Model.tooltipText(root.currentEntry, root.state, root.language, root.numerals))
            : root.emptyCollectionText
        onPressed: function(buttonCode) {
            if (buttonCode === Qt.RightButton)
                root.next();
            else if (buttonCode === Qt.MiddleButton)
                root.togglePaused();
            else if (!root.currentEntry)
                root.openEmptyCollection();
            else
                root.togglePanel();
        }
        onWheelMoved: function(delta) {
            if (delta > 0)
                root.previous();
            else if (delta < 0)
                root.next();
        }

        Text {
            id: barLabel

            visible: !root.vertical
            anchors.centerIn: parent
            text: root.horizontalText
            textFormat: Text.PlainText
            color: button.foreground
            font.family: root.barTextFont
            font.pixelSize: button.fontSize
            renderType: Text.NativeRendering
            horizontalAlignment: Text.AlignHCenter
            verticalAlignment: Text.AlignVCenter
        }

        Column {
            visible: root.vertical
            anchors.fill: parent

            Repeater {
                model: root.verticalText.split("\n")

                OpticalGlyph {
                    required property string modelData

                    width: button.width
                    height: Style.bar.iconSlot
                    text: modelData
                    fontFamily: root.barTextFont
                    fontSize: modelData.length > 5 ? button.fontSize * 0.72 : button.fontSize * 0.86
                    color: button.foreground
                    opacity: root.paused ? 0.5 : 1
                }

            }

        }

    }

}

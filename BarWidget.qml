import "lib/Presentation.js" as Presentation
import "lib/Library.js" as Library
import "lib/Notifications.js" as Notifications
import "lib/Plugin.js" as Plugin
import "lib/State.js" as StateModel
import QtQuick
import Quickshell
import Quickshell.Io
import "lib/Session.js" as Session
import "state" as State
import "services"
import "ui"
import qs.Commons
import qs.Ui

BarWidget {
    id: root

    property date now: new Date()
    readonly property var settingDefaults: Presentation.settingsDefaults()
    readonly property string language: Presentation.normalizeLanguage(setting("language", settingDefaults.language), Qt.locale().name)
    readonly property string numerals: Presentation.normalizeNumerals(setting("numerals", settingDefaults.numerals))
    readonly property string collection: Library.normalizeCollection(setting("collection", settingDefaults.collection))
    readonly property string order: StateModel.normalizeOrder(setting("order", settingDefaults.order))
    readonly property string barFormat: Presentation.normalizeBarFormat(setting("barFormat", settingDefaults.barFormat))
    readonly property int maxCharacters: Library.clampInteger(setting("maxCharacters", settingDefaults.maxCharacters), 12, 160, settingDefaults.maxCharacters)
    readonly property bool showContext: Presentation.booleanValue(setting("showContext", settingDefaults.showContext), settingDefaults.showContext)
    readonly property bool showBarText: Presentation.booleanValue(setting("showBarText", settingDefaults.showBarText), settingDefaults.showBarText)
    readonly property int intervalMs: Presentation.intervalMilliseconds(setting("interval", settingDefaults.interval))
    readonly property bool pauseWhileOpen: Presentation.booleanValue(setting("pauseWhileOpen", settingDefaults.pauseWhileOpen), settingDefaults.pauseWhileOpen)
    readonly property bool showCounter: Presentation.booleanValue(setting("showCounter", settingDefaults.showCounter), settingDefaults.showCounter)
    readonly property bool notificationsEnabled: Presentation.booleanValue(setting("notificationsEnabled", settingDefaults.notificationsEnabled), settingDefaults.notificationsEnabled)
    readonly property int notificationFrequency: Notifications.normalizeFrequency(setting("notificationFrequency", settingDefaults.notificationFrequency))
    readonly property string notificationUnit: Notifications.normalizeUnit(setting("notificationUnit", settingDefaults.notificationUnit))
    readonly property int notificationHour: Notifications.normalizeHour(setting("notificationHour", settingDefaults.notificationHour))
    readonly property int notificationDurationSeconds: Notifications.normalizeDuration(setting("notificationDurationSeconds", settingDefaults.notificationDurationSeconds))
    readonly property string configuredFont: String(setting("fontFamily", settingDefaults.fontFamily))
    readonly property string configuredArabicFont: String(setting("arabicFontFamily", settingDefaults.arabicFontFamily))
    readonly property var state: stateStore.state
    readonly property string dayKey: StateModel.dateKey(now)
    readonly property var currentEntry: Library.currentEntry(state, collection, now)
    readonly property int currentCount: StateModel.entryCount(state, currentEntry)
    readonly property real completionRatio: StateModel.progressRatio(currentCount, currentEntry)
    readonly property bool paused: state && state.paused === true
    readonly property string automaticPeriod: Library.automaticPeriod(now)
    readonly property bool opened: panelLoader.item ? panelLoader.item.opened === true : false
    readonly property bool popoutSwitchClosing: panelLoader.item ? panelLoader.item.popoutSwitchClosing === true : false
    readonly property real openPanelIndicatorWidth: barLabel.visible ? barLabel.implicitWidth : 0
    readonly property real openPanelIndicatorHeight: Math.max(Style.space(10), Math.round(Style.bar.iconSlot * 0.55))
    readonly property string baseText: Presentation.barContent(currentEntry, barFormat, language)
    readonly property string contextText: showContext && barFormat !== "Chapter" && barFormat !== "Compact" ? Presentation.contextLabel(currentEntry, language) : ""
    readonly property string counterText: currentEntry ? Presentation.progressText(currentCount, currentEntry.repeatCount, language, numerals) : ""
    readonly property string counterSuffix: showCounter && currentEntry && currentEntry.repeatCount > 1 ? counterText : ""
    readonly property string emptyCollectionText: collection === "Personal"
        ? Presentation.text("addPersonal", language)
        : Presentation.text(collection === "Favorites" ? "noFavorites" : "noResults", language)
    readonly property string horizontalText: stateStore.loadFailed
        ? Presentation.text("loadFailed", language) : currentEntry
        ? Presentation.composeBarText(baseText, contextText, counterSuffix, maxCharacters)
        : Presentation.composeBarText(emptyCollectionText, "", "", maxCharacters)
    readonly property string verticalText: stateStore.loadFailed ? "!" : currentEntry
        ? (language === "ar" ? "ذِكر" : "Zikr")
            + (showCounter && currentEntry.repeatCount > 1 ? "\n" + counterText : "")
        : "+"
    readonly property string contentFont: configuredFont !== "" ? configuredFont : (bar ? bar.fontFamily : Style.font.family)
    readonly property string arabicFont: configuredArabicFont !== "" ? configuredArabicFont : "Noto Naskh Arabic"
    readonly property string barTextFont: configuredFont !== "" ? configuredFont : (Presentation.containsArabic(horizontalText) ? "Noto Sans Arabic" : contentFont)
    readonly property ZikrTheme visualTheme: zikrTheme

    ZikrTheme {
        id: zikrTheme
    }

    function requestPanel(action) {
        if (!stateStore.loaded)
            return;
        if (panelLoader.item) {
            action(panelLoader.item);
            return;
        }
        panelLoader.pendingActions.push(action);
        panelLoader.active = true;
    }

    function commit(nextState) {
        var latest = stateStore.latestState();
        if (!stateStore.loaded || nextState === latest)
            return;

        stateStore.apply(nextState);
        root.broadcast("syncSharedState");
    }

    function syncSharedState() {
        stateStore.syncSharedState();
    }

    function next() {
        commit(StateModel.nextEntryState(stateStore.latestState(), collection, order, new Date()));
    }

    function previous() {
        commit(StateModel.previousEntryState(stateStore.latestState(), collection, order, new Date()));
    }

    function selectEntry(id) {
        commit(StateModel.selectEntryState(stateStore.latestState(), id, new Date()));
    }

    function openEntry(id) {
        if (!Library.validEntryId(id, stateStore.latestState()))
            return false;
        selectEntry(id);
        requestPanel(function(target) { target.open(); });
        return true;
    }

    function toggleFavorite() {
        if (!currentEntry)
            return ;

        var nextState = StateModel.toggleFavoriteState(stateStore.latestState(), currentEntry.id, new Date());
        if (collection === "Favorites")
            nextState = StateModel.ensureCurrent(nextState, collection, order, new Date());

        commit(nextState);
    }

    function count() {
        if (!currentEntry)
            return ;

        commit(StateModel.incrementCountState(stateStore.latestState(), currentEntry, new Date()));
    }

    function togglePaused() {
        commit(StateModel.togglePausedState(stateStore.latestState(), new Date()));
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
        var nextState = StateModel.savePersonalEntryState(latest, id, values, new Date());
        if (nextState === latest)
            return "";

        var requested = Library.entryById(id, nextState);
        var savedId = Library.isPersonalEntry(requested)
            ? requested.id : nextState.personalEntries[nextState.personalEntries.length - 1].id;
        commit(nextState);
        return savedId;
    }

    function deletePersonalEntry(id) {
        var latest = stateStore.latestState();
        var nextState = StateModel.deletePersonalEntryState(latest, id, new Date());
        if (nextState === latest)
            return false;

        nextState = StateModel.ensureCurrent(nextState, collection, order, new Date());
        commit(nextState);
        return true;
    }

    function copyPersonalBackup() {
        Quickshell.clipboardText = Library.personalBackupText(stateStore.latestState());
        return stateStore.latestState().personalEntries.length;
    }

    function importPersonalBackup(raw) {
        var result = StateModel.importPersonalBackupState(stateStore.latestState(), raw, new Date());
        if (!result.ok)
            return result;

        result.state = StateModel.ensureCurrent(result.state, collection, order, new Date());
        commit(result.state);
        return result;
    }

    function open() {
        requestPanel(function(target) { target.open(); });
    }

    function openLibrary() {
        requestPanel(function(target) { target.openLibrary(); });
    }

    function openPersonal() {
        requestPanel(function(target) { target.openPersonalEditor(null); });
    }

    function openEmptyCollection() {
        requestPanel(function(target) {
            if (collection === "Personal") {
                target.openPersonalEditor(null);
                return;
            }
            target.libraryFilter = collection === "Favorites" ? "Favorites" : "All";
            target.openLibrary();
        });
    }

    function close() {
        if (panelLoader.item) {
            panelLoader.item.close();
        } else {
            panelLoader.pendingActions = [];
        }

    }

    function togglePanel() {
        requestPanel(function(target) { target.toggle(); });
    }

    function closeForPopoutSwitch() {
        if (panelLoader.item) {
            panelLoader.item.closeForPopoutSwitch();
        } else {
            panelLoader.pendingActions = [];
        }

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
        var effectiveLanguage = Presentation.normalizeLanguage(entry.language, Qt.locale().name);
        if (effectiveLanguage !== "en"
                && (entry.barFormat === "Translation" || entry.barFormat === "Both"))
            entry.barFormat = "Arabic";
        root.settings = entry;
        if (root.bar && root.bar.shell && typeof root.bar.shell.updateEntryInline === "function")
            root.bar.shell.updateEntryInline(root.moduleName, entry);

    }

    function syncCollection() {
        if (!stateStore.loaded)
            return;

        var latest = stateStore.latestState();
        var nextState = StateModel.ensureCurrent(latest, collection, order, new Date());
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

    moduleName: Plugin.ID
    implicitWidth: button.implicitWidth
    implicitHeight: button.implicitHeight
    onBarChanged: injectPanel()
    onSettingsChanged: injectPanel()
    onOpenedChanged: Session.setPanelOpen(root, opened)
    onCollectionChanged: Qt.callLater(syncCollection)
    onOrderChanged: Qt.callLater(syncCollection)
    onDayKeyChanged: syncCollection()
    onAutomaticPeriodChanged: {
        if (collection === "Automatic")
            syncCollection();

    }
    Component.onDestruction: Session.setPanelOpen(root, false)

    State.StateStore {
        id: stateStore
        onLoadFailedChanged: {
            if (loadFailed && root.opened)
                root.close();
        }
    }

    NotificationScheduler {
        stateStore: stateStore
        now: root.now
        notificationsEnabled: root.notificationsEnabled
        frequency: root.notificationFrequency
        unit: root.notificationUnit
        deliveryHour: root.notificationHour
        durationSeconds: root.notificationDurationSeconds
        collection: root.collection
        language: root.language
        onCommitRequested: function(state) { root.commit(state); }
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

        property var pendingActions: []

        active: false
        source: Qt.resolvedUrl("ui/Panel.qml")
        visible: false
        onLoaded: {
            root.injectPanel();
            var actions = pendingActions;
            pendingActions = [];
            actions.forEach(function(action) { action(item); });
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

        function openEntry(id: string) {
            root.openEntry(id);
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

        target: Plugin.ID
    }

    WidgetButton {
        id: button

        anchors.fill: parent
        bar: root.bar
        text: ""
        labelVisible: false
        hasVisualContent: true
        fixedWidth: root.vertical ? -1 : root.showBarText
            ? Math.max(12, barLabel.implicitWidth + button.scaledHorizontalMargin * 2)
            : Style.bar.iconSlot
        fixedHeight: root.vertical ? root.showBarText
            ? Style.bar.iconSlot * (root.showCounter && root.currentEntry && root.currentEntry.repeatCount > 1 ? 2 : 1)
            : Style.bar.iconSlot : -1
        horizontalMargin: 8.75
        verticalPadding: 8.75
        fontFamily: root.barTextFont
        dimmed: root.paused
        tooltipText: stateStore.loadFailed ? Presentation.text("retryLoad", root.language)
            : root.currentEntry
            ? (Library.isPersonalEntry(root.currentEntry)
                ? Presentation.text("personalBadge", root.language)
                : Presentation.tooltipText(root.currentEntry, root.currentCount, root.language, root.numerals))
            : root.emptyCollectionText
        onPressed: function(buttonCode) {
            if (stateStore.loadFailed)
                Session.retryLoad();
            else if (buttonCode === Qt.RightButton)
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

            visible: !root.vertical && root.showBarText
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

        Rectangle {
            visible: stateStore.loaded && !root.vertical && root.showBarText && root.showCounter && root.currentEntry
                && root.currentEntry.repeatCount > 1
            width: root.openPanelIndicatorWidth
            height: root.visualTheme.borderWidth
            anchors.horizontalCenter: parent.horizontalCenter
            anchors.bottom: parent.bottom
            anchors.bottomMargin: Style.space(2)
            radius: height / 2
            color: root.visualTheme.barTrack(button.foreground)

            Rectangle {
                width: parent.width * root.completionRatio
                height: parent.height
                x: root.language === "ar" ? parent.width - width : 0
                radius: height / 2
                color: root.visualTheme.accent
            }
        }

        Rectangle {
            visible: root.vertical && root.opened
            width: root.visualTheme.borderWidth
            height: root.openPanelIndicatorHeight
            anchors.right: parent.right
            anchors.verticalCenter: parent.verticalCenter
            radius: width / 2
            color: root.visualTheme.accent
        }

        Column {
            visible: root.vertical && root.showBarText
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
                    opacity: root.paused ? root.visualTheme.dimmedOpacity : 1
                }

            }

        }

        OpticalGlyph {
            visible: !root.showBarText
            anchors.centerIn: parent
            text: stateStore.loadFailed ? "!" : Plugin.BAR_GLYPH
            fontFamily: Style.font.family
            fontSize: button.fontSize
            color: button.foreground
            opacity: root.paused ? root.visualTheme.dimmedOpacity : 1
        }

    }

}

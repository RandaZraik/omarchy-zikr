import "../lib/Presentation.js" as Presentation
import "../lib/Library.js" as Library
import "../lib/State.js" as StateModel
import QtQuick
import Quickshell
import qs.Commons
import qs.Ui

Panel {
    id: root

    property var anchorItem: null
    property var hostWidget: null
    readonly property var barIdentity: hostWidget || root
    readonly property var settingDefaults: hostWidget ? hostWidget.settingDefaults : Presentation.settingsDefaults()
    property string mode: "reader"
    property string libraryFilter: "All"
    readonly property bool configuredShowDetails: Presentation.booleanValue(
        setting("showSource", settingDefaults.showSource), settingDefaults.showSource)
    property bool showDetails: configuredShowDetails
    property bool copied: false
    property string libraryNotice: ""
    readonly property var state: hostWidget ? hostWidget.state : StateModel.defaultState(new Date())
    readonly property var currentEntry: hostWidget ? hostWidget.currentEntry : null
    readonly property string language: hostWidget ? hostWidget.language : "ar"
    readonly property bool rightToLeft: language === "ar"
    readonly property string numerals: hostWidget ? hostWidget.numerals : "Native"
    readonly property string collection: hostWidget ? hostWidget.collection : "Automatic"
    readonly property bool showTranslation: language === "en" && Presentation.booleanValue(
        setting("showTranslation", settingDefaults.showTranslation), settingDefaults.showTranslation)
    readonly property bool showTransliteration: language === "en" && Presentation.booleanValue(
        setting("showTransliteration", settingDefaults.showTransliteration), settingDefaults.showTransliteration)
    readonly property bool centerPanel: Presentation.normalizePanelPosition(
        setting("panelPosition", settingDefaults.panelPosition)) === "Centered"
    readonly property real textScale: Presentation.textSizeMultiplier(setting("textSize", settingDefaults.textSize))
    readonly property string contentFont: hostWidget ? hostWidget.contentFont : Style.font.family
    readonly property string arabicFont: hostWidget ? hostWidget.arabicFont : "Noto Naskh Arabic"
    readonly property string interfaceFont: language === "ar" ? (hostWidget ? hostWidget.barTextFont : "Noto Sans Arabic") : contentFont
    readonly property ZikrTheme visualTheme: hostWidget && hostWidget.visualTheme
        ? hostWidget.visualTheme : fallbackTheme
    readonly property color contentForeground: visualTheme.text
    readonly property color accentColor: visualTheme.accent
    readonly property int currentCount: StateModel.entryCount(state, currentEntry)
    readonly property bool currentComplete: StateModel.isCompleted(state, currentEntry)
    readonly property bool favorite: currentEntry ? StateModel.isFavorite(state, currentEntry.id) : false
    readonly property var collectionOptions: Presentation.collectionSettingOptions(language)
    readonly property bool blockedByControl: libraryPane.controlBlocked || collectionPicker.popupOpen

    onConfiguredShowDetailsChanged: showDetails = configuredShowDetails
    onOpenedChanged: {
        if (!opened)
            collectionPicker.close();
    }

    function next() {
        if (hostWidget)
            hostWidget.next();

    }

    function previous() {
        if (hostWidget)
            hostWidget.previous();

    }

    function count() {
        if (hostWidget)
            hostWidget.count();

    }

    function toggleFavorite() {
        if (hostWidget)
            hostWidget.toggleFavorite();

    }

    function togglePaused() {
        if (hostWidget)
            hostWidget.togglePaused();

    }

    function selectCollection(value) {
        if (!hostWidget)
            return;

        var selected = Library.normalizeCollection(value);
        if (selected !== collection)
            hostWidget.persistSettings({ collection: selected });
    }

    function selectEntry(entry) {
        if (!entry || !hostWidget)
            return ;

        hostWidget.selectEntry(entry.id);
        activateReader();
    }

    function activateReader() {
        mode = "reader";
        libraryPane.clearSearch();
        Qt.callLater(function() {
            keyCatcher.forceActiveFocus();
        });
    }

    function copyCurrent() {
        if (!hostWidget || !currentEntry)
            return ;

        hostWidget.copyCurrent();
        copied = true;
        copiedTimer.restart();
    }

    function openLibrary() {
        mode = "library";
        if (!opened)
            root.controller.show();

        Qt.callLater(function() {
            libraryPane.focusSearch();
        });
    }

    function openSettings() {
        if (mode === "settings")
            return;

        mode = "settings";
        libraryPane.clearSearch();
        Qt.callLater(function() {
            settingsPane.focusFirst();
        });
    }

    function openPersonalEditor(entry) {
        if (!entry && !Library.canAddPersonalEntry(state)) {
            libraryFilter = "Personal";
            openLibrary();
            showLibraryNotice(Presentation.text("personalLimit", language));
            return;
        }
        mode = "personal";
        libraryPane.clearSearch();
        personalPane.load(entry || null);
        if (!opened)
            root.controller.show();
    }

    function savePersonalEntry(id, values) {
        if (!hostWidget)
            return;
        var savedId = hostWidget.savePersonalEntry(id, values);
        if (savedId === "") {
            showLibraryNotice(Presentation.text("personalLimit", language));
            return;
        }
        hostWidget.selectEntry(savedId);
        activateReader();
    }

    function deletePersonalEntry(id) {
        if (hostWidget)
            hostWidget.deletePersonalEntry(id);
        libraryFilter = "Personal";
        openLibrary();
    }

    function showLibraryNotice(value) {
        libraryNotice = value;
        libraryNoticeTimer.restart();
    }

    function copyPersonalBackup() {
        if (!hostWidget)
            return;
        var count = hostWidget.copyPersonalBackup();
        showLibraryNotice(Presentation.text("backupCopied", language) + " · "
            + Presentation.localizeNumber(count, language, numerals));
    }

    function importPersonalBackup() {
        if (!hostWidget)
            return;
        var result = hostWidget.importPersonalBackup(Quickshell.clipboardText);
        if (!result.ok) {
            showLibraryNotice(Presentation.text(result.error === "limit" ? "personalLimit" : "invalidBackup", language));
            return;
        }
        libraryFilter = "Personal";
        showLibraryNotice(Presentation.text("backupImported", language) + " · "
            + Presentation.localizeNumber(result.count, language, numerals));
    }

    function open() {
        activateReader();
        root.controller.show();
    }

    function close() {
        root.controller.hide();
    }

    function toggle() {
        opened ? close() : open();
    }

    function switchPanel(direction) {
        if (bar && typeof bar.switchPanelFrom === "function")
            return bar.switchPanelFrom(barIdentity, direction);

        return false;
    }

    moduleName: "io.github.randazraik.zikr"
    ipcTarget: "io.github.randazraik.zikr"
    manageIpc: false

    Timer {
        id: copiedTimer

        interval: 1200
        onTriggered: root.copied = false
    }

    Timer {
        id: libraryNoticeTimer

        interval: 2600
        onTriggered: root.libraryNotice = ""
    }

    ZikrTheme {
        id: fallbackTheme
    }

    KeyboardPanel {
        id: panel

        anchorItem: root.anchorItem
        owner: root.barIdentity
        bar: root.bar
        open: root.opened
        centerOnBar: root.centerPanel
        focusTarget: keyCatcher
        borderSpec: Border.flat(root.visualTheme.hairline, root.visualTheme.borderWidth)
        contentWidth: panel.fittedContentWidth(Style.space(690), Style.space(790))
        contentHeight: root.mode === "reader" ? panel.fittedContentHeight(
            Math.max(Style.space(240) - panel.verticalContentInset,
                readerPane.desiredHeight + topBar.height + Style.space(20)),
            Style.space(680)) : panel.cappedContentHeight(Style.space(680))

        PanelKeyCatcher {
            id: keyCatcher

            anchors.fill: parent
            blocked: root.mode === "settings" || root.mode === "personal" || root.blockedByControl
            onMoveRequested: function(dx, dy) {
                if (root.mode === "library") {
                    if (dy !== 0)
                        libraryPane.moveSelection(dy > 0 ? 1 : -1);
                    return ;
                }
                if (dx > 0)
                    root.next();
                else if (dx < 0)
                    root.previous();
                else if (dy > 0)
                    root.count();
            }
            onActivateRequested: {
                if (root.mode === "library")
                    libraryPane.activateSelection();
                else
                    root.count();
            }
            onCloseRequested: root.close()
            onTabRequested: function(direction) {
                root.switchPanel(direction);
            }
            onTextKey: function(value) {
                if (value === "/")
                    root.openLibrary();
                else if (value === "s" || value === "S")
                    root.openSettings();
                else if (value === "n" || value === "N")
                    root.next();
                else if (value === "p" || value === "P")
                    root.previous();
                else if (value === "c" || value === "C")
                    root.copyCurrent();
                else if (value === "f" || value === "F")
                    root.toggleFavorite();
                else if ((value === "g" || value === "G") && root.mode === "reader")
                    collectionPicker.open();
            }

            Column {
                anchors.fill: parent
                spacing: Style.space(10)

                Item {
                    id: topBar

                    width: parent.width
                    height: Style.space(42)

                    Rectangle {
                        anchors.fill: navigationTabs
                        anchors.margins: -Style.space(3)
                        radius: root.visualTheme.radius
                        color: root.visualTheme.navigationSurface
                    }

                    Row {
                        id: navigationTabs

                        height: Style.space(36)
                        spacing: Style.space(4)
                        layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight
                        x: root.rightToLeft ? parent.width - width : 0
                        anchors.verticalCenter: parent.verticalCenter

                        Button {
                            height: parent.height
                            text: Presentation.text("reader", root.language)
                            selected: root.mode === "reader"
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.activateReader()
                        }

                        Button {
                            height: parent.height
                            text: Presentation.text("library", root.language)
                            selected: root.mode === "library" || root.mode === "personal"
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.openLibrary()
                        }

                        Button {
                            height: parent.height
                            text: Presentation.text("settings", root.language)
                            iconText: "󰒓"
                            selected: root.mode === "settings"
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.openSettings()
                        }

                    }

                    Row {
                        visible: root.mode === "reader" || root.mode === "library"
                        height: Style.space(36)
                        spacing: Style.space(6)
                        layoutDirection: root.rightToLeft ? Qt.LeftToRight : Qt.RightToLeft
                        x: root.rightToLeft ? 0 : parent.width - width
                        anchors.verticalCenter: parent.verticalCenter

                        Button {
                            id: pauseButton

                            width: Style.space(36)
                            height: parent.height
                            iconText: root.state.paused ? "▶" : "Ⅱ"
                            tooltipText: Presentation.text(root.state.paused ? "resume" : "pause", root.language)
                            selected: root.state.paused === true
                            bordered: true
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            horizontalPadding: 0
                            verticalPadding: 0
                            onClicked: root.togglePaused()
                        }

                        ScrollableDropdown {
                            id: collectionPicker

                            visible: root.mode === "reader"
                            width: Style.space(220)
                            height: parent.height
                            showLabel: false
                            rowHeight: parent.height
                            value: root.collection
                            options: root.collectionOptions
                            theme: root.visualTheme
                            fontFamily: root.interfaceFont
                            rightToLeft: root.rightToLeft
                            onPopupOpenChanged: {
                                if (!popupOpen)
                                    Qt.callLater(function() {
                                        if (root.opened && root.mode === "reader")
                                            keyCatcher.forceActiveFocus();
                                    });
                            }
                            onChanged: function(value) { root.selectCollection(value); }
                        }
                    }

                    Row {
                        visible: root.mode === "settings"
                        height: Style.space(36)
                        spacing: Style.space(6)
                        layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight
                        x: root.rightToLeft ? 0 : parent.width - width
                        anchors.verticalCenter: parent.verticalCenter

                        Button {
                            height: parent.height
                            text: Presentation.text("reset", root.language)
                            foreground: root.contentForeground
                            fontFamily: root.interfaceFont
                            bordered: true
                            focusable: true
                            enabled: settingsPane.dirty
                            opacity: enabled ? 1 : root.visualTheme.disabledOpacity
                            horizontalPadding: Style.space(10)
                            verticalPadding: Style.space(5)
                            onClicked: settingsPane.reset()
                        }

                        Button {
                            height: parent.height
                            text: Presentation.text("apply", root.language)
                            iconText: "󰄬"
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            selected: settingsPane.dirty
                            bordered: true
                            focusable: true
                            enabled: settingsPane.dirty
                            opacity: enabled ? 1 : root.visualTheme.disabledOpacity
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: settingsPane.apply()
                        }
                    }

                }

                PanelSeparator {
                    width: parent.width
                    foreground: root.contentForeground
                    strength: root.visualTheme.controlDividerStrength
                }

                Item {
                    width: parent.width
                    height: parent.height - topBar.height - Style.space(20)

                    ReaderPane {
                        id: readerPane

                        visible: root.mode === "reader"
                        anchors.fill: parent
                        entry: root.currentEntry
                        collection: root.collection
                        language: root.language
                        numerals: root.numerals
                        contentFont: root.contentFont
                        arabicFont: root.arabicFont
                        interfaceFont: root.interfaceFont
                        theme: root.visualTheme
                        textScale: root.textScale
                        showTranslation: root.showTranslation
                        showTransliteration: root.showTransliteration
                        showDetails: root.showDetails
                        copied: root.copied
                        currentCount: root.currentCount
                        currentComplete: root.currentComplete
                        favorite: root.favorite
                        onDetailsToggleRequested: root.showDetails = !root.showDetails
                        onPreviousRequested: root.previous()
                        onNextRequested: root.next()
                        onCopyRequested: root.copyCurrent()
                        onCountRequested: root.count()
                        onFavoriteRequested: root.toggleFavorite()
                        onEditRequested: function(entry) { root.openPersonalEditor(entry); }
                    }

                    LibraryPane {
                        id: libraryPane

                        visible: root.mode === "library"
                        anchors.fill: parent
                        state: root.state
                        filter: root.libraryFilter
                        notice: root.libraryNotice
                        language: root.language
                        numerals: root.numerals
                        contentFont: root.contentFont
                        arabicFont: root.arabicFont
                        interfaceFont: root.interfaceFont
                        theme: root.visualTheme
                        onEntryRequested: function(entry) { root.selectEntry(entry); }
                        onFilterRequested: function(value) { root.libraryFilter = value; }
                        onAddPersonalRequested: root.openPersonalEditor(null)
                        onExportRequested: root.copyPersonalBackup()
                        onImportRequested: root.importPersonalBackup()
                        onReturnFocusRequested: keyCatcher.forceActiveFocus()
                    }

                    PersonalEntryPane {
                        id: personalPane

                        visible: root.mode === "personal"
                        anchors.fill: parent
                        language: root.language
                        contentFont: root.contentFont
                        arabicFont: root.arabicFont
                        theme: root.visualTheme
                        onSaveRequested: function(id, values) { root.savePersonalEntry(id, values); }
                        onCancelRequested: root.openLibrary()
                        onCloseRequested: root.close()
                        onDeleteRequested: function(id) { root.deletePersonalEntry(id); }
                    }

                    SettingsPane {
                        id: settingsPane

                        visible: root.mode === "settings"
                        anchors.fill: parent
                        bar: root.bar
                        settings: root.settings
                        defaults: Presentation.settingsDefaults()
                        fields: Presentation.settingsFields(root.language)
                        fontFamily: root.interfaceFont
                        theme: root.visualTheme
                        rightToLeft: root.rightToLeft
                        numberFormatter: function(value) {
                            return Presentation.localizeNumber(value, root.language, root.numerals);
                        }
                        onApplyRequested: function(values) {
                            if (root.hostWidget)
                                root.hostWidget.persistSettings(values);
                        }
                        onCloseRequested: root.close()
                    }

                }

            }

        }

    }

}

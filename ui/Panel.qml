import "../lib/Model.js" as Model
import QtQuick
import Quickshell
import qs.Commons
import qs.Ui

Panel {
    id: root

    property var anchorItem: null
    property var hostWidget: null
    readonly property var barIdentity: hostWidget || root
    readonly property var settingDefaults: hostWidget ? hostWidget.settingDefaults : Model.settingsDefaults()
    property string mode: "reader"
    property string libraryFilter: "All"
    readonly property bool configuredShowDetails: Model.booleanValue(
        setting("showSource", settingDefaults.showSource), settingDefaults.showSource)
    property bool showDetails: configuredShowDetails
    property bool copied: false
    property string libraryNotice: ""
    readonly property var state: hostWidget ? hostWidget.state : Model.defaultState(new Date())
    readonly property var currentEntry: hostWidget ? hostWidget.currentEntry : null
    readonly property string currentEntryId: currentEntry ? currentEntry.id : ""
    readonly property string language: hostWidget ? hostWidget.language : "ar"
    readonly property string numerals: hostWidget ? hostWidget.numerals : "Native"
    readonly property string collection: hostWidget ? hostWidget.collection : "Automatic"
    readonly property bool showTranslation: language === "en" && Model.booleanValue(
        setting("showTranslation", settingDefaults.showTranslation), settingDefaults.showTranslation)
    readonly property bool showTransliteration: language === "en" && Model.booleanValue(
        setting("showTransliteration", settingDefaults.showTransliteration), settingDefaults.showTransliteration)
    readonly property bool centerPanel: Model.normalizePanelPosition(
        setting("panelPosition", settingDefaults.panelPosition)) === "Centered"
    readonly property real textScale: Model.textSizeMultiplier(setting("textSize", settingDefaults.textSize))
    readonly property string contentFont: hostWidget ? hostWidget.contentFont : Style.font.family
    readonly property string arabicFont: hostWidget ? hostWidget.arabicFont : "Noto Naskh Arabic"
    readonly property string interfaceFont: language === "ar" ? (hostWidget ? hostWidget.barTextFont : "Noto Sans Arabic") : contentFont
    readonly property color contentForeground: bar ? bar.foreground : Color.foreground
    readonly property color accentColor: Color.accent
    readonly property color mutedForeground: Util.alpha(contentForeground, 0.68)
    readonly property int currentCount: Model.entryCount(state, currentEntry)
    readonly property bool currentComplete: Model.isCompleted(state, currentEntry)
    readonly property bool favorite: currentEntry ? Model.isFavorite(state, currentEntry.id) : false
    readonly property var libraryFilterOptions: Model.libraryFilterOptions(language)
    readonly property var libraryPool: mode === "library" ? Model.libraryPool(libraryFilter, state) : []
    readonly property var libraryEntries: mode === "library" ? Model.searchLibraryEntries(searchField.text, libraryPool) : []
    readonly property bool blockedByControl: searchField.activeFocus || libraryFilterPicker.popupOpen

    onConfiguredShowDetailsChanged: showDetails = configuredShowDetails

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

    function selectEntry(entry) {
        if (!entry || !hostWidget)
            return ;

        hostWidget.selectEntry(entry.id);
        activateReader();
        readerFlick.contentY = 0;
    }

    function activateReader() {
        mode = "reader";
        searchField.text = "";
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
            searchField.forceActiveFocus();
        });
    }

    function resetLibrarySelection() {
        if (mode !== "library")
            return;
        libraryList.currentIndex = libraryEntries.length > 0 ? 0 : -1;
        libraryList.positionViewAtBeginning();
    }

    function openSettings() {
        if (mode === "settings")
            return;

        mode = "settings";
        searchField.text = "";
        Qt.callLater(function() {
            settingsPane.focusFirst();
        });
    }

    function openPersonalEditor(entry) {
        if (!entry && !Model.canAddPersonalEntry(state)) {
            libraryFilter = "Personal";
            openLibrary();
            showLibraryNotice(Model.text("personalLimit", language));
            return;
        }
        mode = "personal";
        searchField.text = "";
        personalPane.load(entry || null);
        if (!opened)
            root.controller.show();
    }

    function savePersonalEntry(id, values) {
        if (!hostWidget)
            return;
        var savedId = hostWidget.savePersonalEntry(id, values);
        if (savedId === "") {
            showLibraryNotice(Model.text("personalLimit", language));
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
        showLibraryNotice(Model.text("backupCopied", language) + " · "
            + Model.localizeNumber(count, language, numerals));
    }

    function importPersonalBackup() {
        if (!hostWidget)
            return;
        var result = hostWidget.importPersonalBackup(Quickshell.clipboardText);
        if (!result.ok) {
            showLibraryNotice(Model.text(result.error === "limit" ? "personalLimit" : "invalidBackup", language));
            return;
        }
        libraryFilter = "Personal";
        showLibraryNotice(Model.text("backupImported", language) + " · "
            + Model.localizeNumber(result.count, language, numerals));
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
    onCurrentEntryIdChanged: readerFlick.contentY = 0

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

    KeyboardPanel {
        id: panel

        anchorItem: root.anchorItem
        owner: root.barIdentity
        bar: root.bar
        open: root.opened
        centerOnBar: root.centerPanel
        focusTarget: keyCatcher
        contentWidth: panel.fittedContentWidth(Style.space(690), Style.space(790))
        contentHeight: root.mode === "reader" ? panel.fittedContentHeight(Math.max(Style.space(240) - panel.verticalContentInset, readerColumn.implicitHeight + topBar.height + Style.space(20)), Style.space(680)) : panel.cappedContentHeight(Style.space(680))

        PanelKeyCatcher {
            id: keyCatcher

            anchors.fill: parent
            blocked: root.mode === "settings" || root.mode === "personal" || root.blockedByControl
            onMoveRequested: function(dx, dy) {
                if (root.mode === "library") {
                    if (root.libraryEntries.length === 0) {
                        libraryList.currentIndex = -1;
                    } else if (dy > 0) {
                        libraryList.currentIndex = Math.min(root.libraryEntries.length - 1, libraryList.currentIndex + 1);
                    } else if (dy < 0) {
                        libraryList.currentIndex = Math.max(0, libraryList.currentIndex - 1);
                    }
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
                if (root.mode === "library" && libraryList.currentIndex >= 0
                        && libraryList.currentIndex < root.libraryEntries.length)
                    root.selectEntry(root.libraryEntries[libraryList.currentIndex]);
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
                        radius: Style.cornerRadius
                        color: Util.alpha(root.contentForeground, 0.04)
                    }

                    Row {
                        id: navigationTabs

                        height: Style.space(36)
                        spacing: Style.space(4)
                        layoutDirection: root.language === "ar" ? Qt.RightToLeft : Qt.LeftToRight
                        x: root.language === "ar" ? parent.width - width : 0
                        anchors.verticalCenter: parent.verticalCenter

                        Button {
                            height: parent.height
                            text: Model.text("reader", root.language)
                            selected: root.mode === "reader"
                            foreground: root.contentForeground
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.activateReader()
                        }

                        Button {
                            height: parent.height
                            text: Model.text("library", root.language)
                            selected: root.mode === "library" || root.mode === "personal"
                            foreground: root.contentForeground
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.openLibrary()
                        }

                        Button {
                            height: parent.height
                            text: Model.text("settings", root.language)
                            iconText: "󰒓"
                            selected: root.mode === "settings"
                            foreground: root.contentForeground
                            fontFamily: root.interfaceFont
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: root.openSettings()
                        }

                    }

                    Button {
                        id: pauseButton

                        visible: root.mode === "reader" || root.mode === "library"
                        width: Style.space(38)
                        height: Style.space(36)
                        x: root.language === "ar" ? 0 : parent.width - width
                        anchors.verticalCenter: parent.verticalCenter
                        iconText: root.state.paused ? "▶" : "Ⅱ"
                        tooltipText: Model.text(root.state.paused ? "resume" : "pause", root.language)
                        selected: root.state.paused === true
                        bordered: true
                        foreground: root.contentForeground
                        fontFamily: root.interfaceFont
                        horizontalPadding: 0
                        verticalPadding: 0
                        onClicked: root.togglePaused()
                    }

                    Row {
                        visible: root.mode === "settings"
                        height: Style.space(36)
                        spacing: Style.space(6)
                        layoutDirection: root.language === "ar" ? Qt.RightToLeft : Qt.LeftToRight
                        x: root.language === "ar" ? 0 : parent.width - width
                        anchors.verticalCenter: parent.verticalCenter

                        Button {
                            height: parent.height
                            text: Model.text("reset", root.language)
                            foreground: root.contentForeground
                            fontFamily: root.interfaceFont
                            bordered: true
                            focusable: true
                            enabled: settingsPane.dirty
                            opacity: enabled ? 1 : 0.42
                            horizontalPadding: Style.space(10)
                            verticalPadding: Style.space(5)
                            onClicked: settingsPane.reset()
                        }

                        Button {
                            height: parent.height
                            text: Model.text("apply", root.language)
                            iconText: "󰄬"
                            foreground: root.contentForeground
                            accent: root.accentColor
                            fontFamily: root.interfaceFont
                            selected: settingsPane.dirty
                            bordered: true
                            focusable: true
                            enabled: settingsPane.dirty
                            opacity: enabled ? 1 : 0.42
                            horizontalPadding: Style.space(12)
                            verticalPadding: Style.space(5)
                            onClicked: settingsPane.apply()
                        }
                    }

                }

                PanelSeparator {
                    width: parent.width
                    foreground: root.contentForeground
                    strength: 0.13
                }

                Item {
                    width: parent.width
                    height: parent.height - topBar.height - Style.space(20)

                    Flickable {
                        id: readerFlick

                        visible: root.mode === "reader"
                        anchors.fill: parent
                        contentWidth: width
                        contentHeight: readerColumn.implicitHeight
                        clip: true
                        boundsBehavior: Flickable.StopAtBounds

                        Column {
                            id: readerColumn

                            width: readerFlick.width
                            spacing: Style.space(12)

                            Text {
                                visible: root.currentEntry === null
                                width: parent.width
                                height: Style.space(180)
                                text: root.collection === "Favorites" ? Model.text("noFavorites", root.language) : Model.text("noResults", root.language)
                                color: root.mutedForeground
                                font.family: root.language === "ar" ? root.arabicFont : root.contentFont
                                font.pixelSize: Style.font.subtitle
                                horizontalAlignment: Text.AlignHCenter
                                verticalAlignment: Text.AlignVCenter
                                wrapMode: Text.WordWrap
                            }

                            Item {
                                id: readingHeader

                                visible: root.currentEntry !== null
                                width: parent.width
                                height: visible ? Style.space(42) : 0

                                Rectangle {
                                    width: Style.space(2)
                                    height: chapterLabel.implicitHeight
                                    anchors.left: root.language === "ar" ? undefined : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : undefined
                                    anchors.verticalCenter: parent.verticalCenter
                                    radius: width / 2
                                    color: Util.alpha(root.accentColor, 0.78)
                                }

                                Text {
                                    id: chapterLabel

                                    anchors.left: root.language === "ar" ? actionToolbar.right : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : actionToolbar.left
                                    anchors.leftMargin: root.language === "ar" ? Style.space(14) : Style.space(10)
                                    anchors.rightMargin: root.language === "ar" ? Style.space(10) : Style.space(14)
                                    anchors.verticalCenter: parent.verticalCenter
                                    text: root.currentEntry ? (root.language === "en" && root.currentEntry.chapterEn ? root.currentEntry.chapterEn : root.currentEntry.chapterAr) : ""
                                    color: root.mutedForeground
                                    font.family: root.interfaceFont
                                    font.pixelSize: Style.font.body
                                    font.bold: true
                                    horizontalAlignment: root.language === "en" && root.currentEntry && root.currentEntry.chapterEn ? Text.AlignLeft : Text.AlignRight
                                    elide: Text.ElideRight
                                }

                                Rectangle {
                                    id: actionToolbar

                                    width: actionRow.implicitWidth + Style.space(14)
                                    height: Style.space(42)
                                    anchors.left: root.language === "ar" ? parent.left : undefined
                                    anchors.right: root.language === "ar" ? undefined : parent.right
                                    anchors.verticalCenter: parent.verticalCenter
                                    radius: height / 2
                                    color: "transparent"
                                    border.color: Util.alpha(root.contentForeground, 0.11)
                                    border.width: 1

                                    Row {
                                        id: actionRow

                                        anchors.centerIn: parent
                                        spacing: Style.space(4)
                                        layoutDirection: root.language === "ar" ? Qt.RightToLeft : Qt.LeftToRight

                                        PanelActionButton {
                                            size: Style.space(34)
                                            iconText: root.language === "ar" ? "󰅂" : "󰅁"
                                            tooltipText: Model.text("previous", root.language)
                                            foreground: root.mutedForeground
                                            hoverColor: root.contentForeground
                                            fontFamily: root.contentFont
                                            fontSize: Style.font.icon
                                            onClicked: root.previous()
                                        }

                                        PanelActionButton {
                                            size: Style.space(34)
                                            iconText: "󰆏"
                                            tooltipText: root.copied ? Model.text("copied", root.language) : Model.text("copy", root.language)
                                            foreground: root.copied ? root.accentColor : root.contentForeground
                                            hoverColor: root.accentColor
                                            fontFamily: root.contentFont
                                            fontSize: Style.font.icon
                                            onClicked: root.copyCurrent()
                                        }

                                        PanelActionButton {
                                            visible: Model.isPersonalEntry(root.currentEntry)
                                            size: visible ? Style.space(34) : 0
                                            iconText: "󰏫"
                                            tooltipText: Model.text("editPersonal", root.language)
                                            foreground: root.contentForeground
                                            hoverColor: root.accentColor
                                            fontFamily: root.contentFont
                                            fontSize: Style.font.icon
                                            onClicked: root.openPersonalEditor(root.currentEntry)
                                        }

                                        Button {
                                            width: Style.space(78)
                                            height: Style.space(34)
                                            text: Model.progressText(root.currentCount, root.currentEntry ? root.currentEntry.repeatCount : 1, root.language, root.numerals)
                                            tooltipText: Model.text("tapToCount", root.language)
                                            bordered: true
                                            foreground: root.currentComplete ? root.accentColor : root.contentForeground
                                            background: "transparent"
                                            fontFamily: root.interfaceFont
                                            fontSize: Style.font.body
                                            onClicked: root.count()
                                        }

                                        PanelActionButton {
                                            size: Style.space(34)
                                            iconText: root.favorite ? "★" : "☆"
                                            tooltipText: Model.text(root.favorite ? "unfavorite" : "favorite", root.language)
                                            foreground: root.favorite ? root.accentColor : root.contentForeground
                                            hoverColor: root.accentColor
                                            fontFamily: root.contentFont
                                            fontSize: Style.font.subtitle
                                            onClicked: root.toggleFavorite()
                                        }

                                        PanelActionButton {
                                            size: Style.space(34)
                                            iconText: root.language === "ar" ? "󰅁" : "󰅂"
                                            tooltipText: Model.text("next", root.language)
                                            foreground: root.accentColor
                                            hoverColor: root.accentColor
                                            fontFamily: root.contentFont
                                            fontSize: Style.font.icon
                                            onClicked: root.next()
                                        }
                                    }
                                }
                            }

                            Text {
                                visible: root.currentEntry !== null
                                width: parent.width - Style.space(24)
                                x: Style.space(12)
                                text: root.currentEntry ? root.currentEntry.arabic : ""
                                color: root.contentForeground
                                font.family: root.arabicFont
                                font.pixelSize: Math.round(Style.font.displayLarge * 0.76 * root.textScale)
                                font.weight: Font.Medium
                                lineHeight: 1.22
                                lineHeightMode: Text.ProportionalHeight
                                wrapMode: Text.WordWrap
                                horizontalAlignment: Text.AlignRight
                                textFormat: Text.PlainText
                            }

                            Item {
                                visible: root.showTranslation && root.currentEntry && root.currentEntry.translation !== ""
                                width: parent.width
                                height: translationText.implicitHeight + Style.space(18)

                                Rectangle {
                                    width: Style.space(2)
                                    height: parent.height
                                    anchors.left: root.language === "ar" ? undefined : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : undefined
                                    radius: width / 2
                                    color: Util.alpha(root.accentColor, 0.72)
                                }

                                Text {
                                    id: translationText

                                    anchors.fill: parent
                                    anchors.leftMargin: root.language === "ar" ? Style.space(6) : Style.space(14)
                                    anchors.rightMargin: root.language === "ar" ? Style.space(14) : Style.space(6)
                                    anchors.topMargin: Style.space(7)
                                    anchors.bottomMargin: Style.space(7)
                                    text: root.currentEntry ? root.currentEntry.translation : ""
                                    color: Util.alpha(root.contentForeground, 0.82)
                                    font.family: root.contentFont
                                    font.pixelSize: Math.round(Style.font.subtitle * root.textScale)
                                    lineHeight: 1.34
                                    lineHeightMode: Text.ProportionalHeight
                                    wrapMode: Text.WordWrap
                                    textFormat: Text.PlainText
                                }

                            }

                            Text {
                                visible: root.showTransliteration && root.currentEntry && root.currentEntry.transliteration !== ""
                                width: parent.width
                                text: root.currentEntry ? root.currentEntry.transliteration : ""
                                color: root.mutedForeground
                                font.family: root.contentFont
                                font.pixelSize: Math.round(Style.font.body * root.textScale)
                                font.italic: true
                                lineHeight: 1.25
                                lineHeightMode: Text.ProportionalHeight
                                wrapMode: Text.WordWrap
                            }

                            Rectangle {
                                id: detailsCard

                                visible: root.currentEntry !== null && (!Model.isPersonalEntry(root.currentEntry)
                                    || root.currentEntry.personalNotes !== "")
                                width: parent.width
                                height: visible ? detailsHeader.height + (root.showDetails ? detailContent.implicitHeight + Style.space(28) : 0) : 0
                                radius: Style.cornerRadius
                                color: "transparent"
                                border.color: Util.alpha(root.contentForeground, root.showDetails ? 0.17 : 0.11)
                                border.width: 1
                                clip: true

                                Item {
                                    id: detailsHeader

                                    width: parent.width
                                    height: Style.space(42)

                                    Text {
                                        anchors.left: root.language === "ar" ? detailsChevron.right : parent.left
                                        anchors.right: root.language === "ar" ? parent.right : detailsChevron.left
                                        anchors.leftMargin: root.language === "ar" ? Style.space(10) : Style.space(14)
                                        anchors.rightMargin: root.language === "ar" ? Style.space(14) : Style.space(10)
                                        anchors.verticalCenter: parent.verticalCenter
                                        text: Model.text(Model.isPersonalEntry(root.currentEntry) ? "notes" : "details", root.language)
                                        color: root.showDetails ? root.contentForeground : root.mutedForeground
                                        font.family: root.interfaceFont
                                        font.pixelSize: Style.font.body
                                        font.bold: root.showDetails
                                        horizontalAlignment: root.language === "ar" ? Text.AlignRight : Text.AlignLeft
                                        elide: Text.ElideRight
                                    }

                                    Text {
                                        id: detailsChevron

                                        width: Style.space(34)
                                        anchors.left: root.language === "ar" ? parent.left : undefined
                                        anchors.right: root.language === "ar" ? undefined : parent.right
                                        anchors.verticalCenter: parent.verticalCenter
                                        text: root.showDetails ? "⌃" : "⌄"
                                        color: root.accentColor
                                        font.family: root.contentFont
                                        font.pixelSize: Style.font.subtitle
                                        horizontalAlignment: Text.AlignHCenter
                                    }

                                    HoverHandler {
                                        id: detailsHover

                                        cursorShape: Qt.PointingHandCursor
                                    }

                                    TapHandler {
                                        onTapped: root.showDetails = !root.showDetails
                                    }
                                }

                                PanelSeparator {
                                    visible: root.showDetails
                                    width: parent.width - Style.space(24)
                                    x: Style.space(12)
                                    anchors.top: detailsHeader.bottom
                                    foreground: root.contentForeground
                                    strength: 0.12
                                }

                                Rectangle {
                                    visible: root.showDetails
                                    width: Style.space(2)
                                    anchors.top: detailsHeader.bottom
                                    anchors.bottom: parent.bottom
                                    anchors.topMargin: Style.space(12)
                                    anchors.bottomMargin: Style.space(12)
                                    anchors.left: root.language === "ar" ? undefined : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : undefined
                                    anchors.leftMargin: root.language === "ar" ? 0 : Style.space(7)
                                    anchors.rightMargin: root.language === "ar" ? Style.space(7) : 0
                                    radius: width / 2
                                    color: Util.alpha(root.accentColor, 0.72)
                                }

                                Column {
                                    id: detailContent

                                    visible: root.showDetails
                                    anchors.left: parent.left
                                    anchors.right: parent.right
                                    anchors.top: detailsHeader.bottom
                                    anchors.leftMargin: Style.space(16)
                                    anchors.rightMargin: Style.space(16)
                                    anchors.topMargin: Style.space(14)
                                    spacing: Style.space(10)

                                    DetailBlock {
                                        width: parent.width
                                        label: Model.text(Model.isPersonalEntry(root.currentEntry) ? "notes" : "source", root.language)
                                        value: root.currentEntry ? (root.language === "en" && root.currentEntry.sourceEn ? root.currentEntry.sourceEn : root.currentEntry.sourceAr) : ""
                                        badge: root.currentEntry && !Model.isPersonalEntry(root.currentEntry) ? root.currentEntry.gradeAr : ""
                                        foreground: Util.alpha(root.contentForeground, 0.9)
                                        accent: root.accentColor
                                        fontFamily: root.language === "ar" || !root.currentEntry || !root.currentEntry.sourceEn ? root.arabicFont : root.contentFont
                                        labelFontFamily: root.interfaceFont
                                        badgeFontFamily: root.arabicFont
                                        rightToLeft: root.language === "ar" || !root.currentEntry || !root.currentEntry.sourceEn
                                        textScale: root.textScale
                                    }

                                    DetailBlock {
                                        visible: root.currentEntry && (root.currentEntry.virtueAr !== "" || root.currentEntry.virtueEn !== "")
                                        width: parent.width
                                        label: Model.text("virtue", root.language)
                                        value: root.currentEntry ? (root.language === "en" && root.currentEntry.virtueEn ? root.currentEntry.virtueEn : root.currentEntry.virtueAr) : ""
                                        foreground: Util.alpha(root.contentForeground, 0.9)
                                        accent: root.accentColor
                                        fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                                        labelFontFamily: root.interfaceFont
                                        badgeFontFamily: root.arabicFont
                                        rightToLeft: root.language === "ar" || !root.currentEntry || !root.currentEntry.virtueEn
                                        showDivider: true
                                        textScale: root.textScale
                                    }

                                }

                            }

                            Item {
                                width: 1
                                height: Style.space(4)
                            }

                        }

                    }

                    Column {
                        visible: root.mode === "library"
                        anchors.fill: parent
                        spacing: Style.space(10)

                        Row {
                            id: searchControls

                            width: parent.width
                            height: Style.space(40)
                            spacing: Style.space(8)
                            layoutDirection: root.language === "ar" ? Qt.RightToLeft : Qt.LeftToRight

                            TextField {
                                id: searchField
                                objectName: "librarySearchField"

                                width: parent.width - libraryFilterPicker.width
                                    - addPersonalButton.width - exportPersonalButton.width
                                    - importPersonalButton.width - parent.spacing * 4
                                height: searchControls.height
                                anchors.verticalCenter: parent.verticalCenter
                                placeholderText: Model.searchPlaceholder(root.language, root.numerals, root.libraryPool.length)
                                foreground: root.contentForeground
                                font.family: root.interfaceFont
                                Keys.onEscapePressed: {
                                    text = "";
                                    keyCatcher.forceActiveFocus();
                                }
                                Keys.onDownPressed: {
                                    libraryList.forceActiveFocus();
                                    libraryList.currentIndex = root.libraryEntries.length > 0
                                        ? Math.max(0, Math.min(root.libraryEntries.length - 1,
                                            libraryList.currentIndex)) : -1;
                                }
                                onTextChanged: Qt.callLater(root.resetLibrarySelection)
                                onAccepted: {
                                    if (root.libraryEntries.length > 0)
                                        root.selectEntry(root.libraryEntries[0]);

                                }
                            }

                            ScrollableDropdown {
                                id: libraryFilterPicker

                                width: Style.space(205)
                                height: searchControls.height
                                rowHeight: searchControls.height
                                anchors.verticalCenter: parent.verticalCenter
                                showLabel: false
                                value: root.libraryFilter
                                options: root.libraryFilterOptions
                                foreground: root.contentForeground
                                fontFamily: root.interfaceFont
                                onChanged: function(value) {
                                    root.libraryFilter = value;
                                    libraryList.positionViewAtBeginning();
                                    libraryList.currentIndex = root.libraryEntries.length > 0 ? 0 : -1;
                                }
                            }

                            PanelActionButton {
                                id: addPersonalButton

                                size: searchControls.height
                                iconText: "+"
                                tooltipText: Model.text("addPersonal", root.language)
                                foreground: root.contentForeground
                                hoverColor: root.accentColor
                                fontFamily: root.contentFont
                                fontSize: Style.font.subtitle
                                focusable: true
                                bordered: true
                                enabled: Model.canAddPersonalEntry(root.state)
                                onClicked: root.openPersonalEditor(null)
                            }

                            PanelActionButton {
                                id: exportPersonalButton

                                size: searchControls.height
                                iconText: "↑"
                                tooltipText: Model.text("exportPersonal", root.language)
                                foreground: root.contentForeground
                                hoverColor: root.accentColor
                                fontFamily: root.contentFont
                                fontSize: Style.font.subtitle
                                focusable: true
                                bordered: true
                                enabled: root.state.personalEntries.length > 0
                                onClicked: root.copyPersonalBackup()
                            }

                            PanelActionButton {
                                id: importPersonalButton

                                size: searchControls.height
                                iconText: "↓"
                                tooltipText: Model.text("importPersonal", root.language)
                                foreground: root.contentForeground
                                hoverColor: root.accentColor
                                fontFamily: root.contentFont
                                fontSize: Style.font.subtitle
                                focusable: true
                                bordered: true
                                onClicked: root.importPersonalBackup()
                            }

                        }

                        Item {
                            width: parent.width
                            height: Style.space(18)

                            Text {
                                anchors.left: root.language === "ar" ? undefined : parent.left
                                anchors.right: root.language === "ar" ? parent.right : undefined
                                text: Model.localizeNumber(root.libraryEntries.length, root.language, root.numerals) + " / " + Model.localizeNumber(root.libraryPool.length, root.language, root.numerals)
                                color: root.mutedForeground
                                font.family: root.interfaceFont
                                font.pixelSize: Style.font.bodySmall
                            }

                            Text {
                                visible: root.libraryNotice !== ""
                                anchors.left: root.language === "ar" ? parent.left : undefined
                                anchors.right: root.language === "ar" ? undefined : parent.right
                                text: root.libraryNotice
                                color: root.accentColor
                                font.family: root.interfaceFont
                                font.pixelSize: Style.font.bodySmall
                            }
                        }

                        ListView {
                            id: libraryList
                            objectName: "libraryResultList"

                            width: parent.width
                            height: parent.height - searchControls.height - Style.space(38)
                            model: root.libraryEntries
                            clip: true
                            spacing: Style.space(2)
                            boundsBehavior: Flickable.StopAtBounds
                            currentIndex: root.libraryEntries.length > 0 ? 0 : -1
                            Keys.onReturnPressed: {
                                if (currentIndex >= 0 && currentIndex < root.libraryEntries.length)
                                    root.selectEntry(root.libraryEntries[currentIndex]);

                            }
                            Keys.onEnterPressed: {
                                if (currentIndex >= 0 && currentIndex < root.libraryEntries.length)
                                    root.selectEntry(root.libraryEntries[currentIndex]);

                            }
                            Keys.onEscapePressed: searchField.forceActiveFocus()

                            Text {
                                visible: root.libraryEntries.length === 0
                                anchors.centerIn: parent
                                text: root.libraryFilter === "Favorites" && searchField.text === ""
                                    ? Model.text("noFavorites", root.language)
                                    : (root.libraryFilter === "Personal" && searchField.text === ""
                                        ? Model.text("noPersonal", root.language) : Model.text("noResults", root.language))
                                color: root.mutedForeground
                                font.family: root.interfaceFont
                                font.pixelSize: Style.font.subtitle
                            }

                            delegate: Rectangle {
                                id: resultRow

                                required property var modelData
                                required property int index

                                width: libraryList.width
                                height: Math.max(Style.space(64), resultContent.implicitHeight + Style.space(20))
                                radius: Style.cornerRadius
                                color: index === libraryList.currentIndex ? Util.alpha(root.contentForeground, 0.065) : rowHover.hovered ? Util.alpha(root.contentForeground, 0.035) : "transparent"

                                Rectangle {
                                    visible: resultRow.index === libraryList.currentIndex || rowHover.hovered
                                    width: Style.space(2)
                                    height: parent.height - Style.space(18)
                                    anchors.left: root.language === "ar" ? undefined : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : undefined
                                    anchors.verticalCenter: parent.verticalCenter
                                    radius: width / 2
                                    color: Util.alpha(root.accentColor, resultRow.index === libraryList.currentIndex ? 0.82 : 0.38)
                                }

                                Column {
                                    id: resultContent

                                    anchors.left: root.language === "ar" ? resultMeta.right : parent.left
                                    anchors.right: root.language === "ar" ? parent.right : resultMeta.left
                                    anchors.verticalCenter: parent.verticalCenter
                                    anchors.leftMargin: Style.space(12)
                                    anchors.rightMargin: Style.space(12)
                                    spacing: Style.space(3)

                                    Text {
                                        width: parent.width
                                        text: resultRow.modelData.arabic
                                        color: root.contentForeground
                                        font.family: root.arabicFont
                                        font.pixelSize: Style.font.body
                                        font.weight: Font.Medium
                                        lineHeight: 1.18
                                        lineHeightMode: Text.ProportionalHeight
                                        horizontalAlignment: Text.AlignRight
                                        wrapMode: Text.WordWrap
                                        maximumLineCount: 2
                                        elide: Text.ElideRight
                                    }

                                    Text {
                                        width: parent.width
                                        text: root.language === "en" && resultRow.modelData.chapterEn ? resultRow.modelData.chapterEn : resultRow.modelData.chapterAr
                                        color: root.mutedForeground
                                        font.family: root.interfaceFont
                                        font.pixelSize: Style.font.bodySmall
                                        horizontalAlignment: root.language === "en" && resultRow.modelData.chapterEn ? Text.AlignLeft : Text.AlignRight
                                        elide: Text.ElideRight
                                    }

                                }

                                Column {
                                    id: resultMeta

                                    width: Style.space(58)
                                    anchors.left: root.language === "ar" ? parent.left : undefined
                                    anchors.right: root.language === "ar" ? undefined : parent.right
                                    anchors.verticalCenter: parent.verticalCenter
                                    anchors.leftMargin: root.language === "ar" ? Style.space(10) : 0
                                    anchors.rightMargin: root.language === "ar" ? 0 : Style.space(10)
                                    spacing: Style.space(3)

                                    Text {
                                        width: parent.width
                                        text: Model.isFavorite(root.state, resultRow.modelData.id) ? "★" : ""
                                        color: root.accentColor
                                        font.family: root.contentFont
                                        font.pixelSize: Style.font.body
                                        horizontalAlignment: Text.AlignHCenter
                                    }

                                    Text {
                                        width: parent.width
                                        text: root.language === "ar" ? Model.localizeNumber(resultRow.modelData.repeatCount, root.language, root.numerals) + "×" : "×" + Model.localizeNumber(resultRow.modelData.repeatCount, root.language, root.numerals)
                                        color: root.mutedForeground
                                        font.family: root.interfaceFont
                                        font.pixelSize: Style.font.bodySmall
                                        horizontalAlignment: Text.AlignHCenter
                                    }

                                }

                                HoverHandler {
                                    id: rowHover

                                    cursorShape: Qt.PointingHandCursor
                                    onHoveredChanged: {
                                        if (hovered)
                                            libraryList.currentIndex = resultRow.index;

                                    }
                                }

                                TapHandler {
                                    onTapped: root.selectEntry(resultRow.modelData)
                                }

                            }

                        }

                    }

                    PersonalEntryPane {
                        id: personalPane

                        visible: root.mode === "personal"
                        anchors.fill: parent
                        language: root.language
                        contentFont: root.contentFont
                        arabicFont: root.arabicFont
                        foreground: root.contentForeground
                        accent: root.accentColor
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
                        defaults: Model.settingsDefaults()
                        fields: Model.settingsFields(root.language)
                        fontFamily: root.interfaceFont
                        foreground: root.contentForeground
                        accent: root.accentColor
                        rightToLeft: root.language === "ar"
                        numberFormatter: function(value) {
                            return Model.localizeNumber(value, root.language, root.numerals);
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

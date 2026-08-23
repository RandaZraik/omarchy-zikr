import "../lib/Library.js" as Library
import "../lib/Presentation.js" as Presentation
import "../lib/State.js" as StateModel
import QtQuick
import qs.Commons
import qs.Ui

FocusScope {
    id: root

    required property ZikrTheme theme
    property var state: ({ personalEntries: [], favorites: [] })
    property string filter: "All"
    property string notice: ""
    property string language: "ar"
    property string numerals: "Native"
    property string contentFont: Style.font.family
    property string arabicFont: "Noto Naskh Arabic"
    property string interfaceFont: Style.font.family

    readonly property bool rightToLeft: language === "ar"
    readonly property color foreground: theme.text
    readonly property color accent: theme.accent
    readonly property color mutedForeground: theme.mutedText
    readonly property var pool: visible ? Library.libraryPool(filter, state) : []
    readonly property var entries: visible ? Library.searchEntries(
        searchField.text, pool, Presentation.searchAliases) : []
    readonly property bool controlBlocked: searchField.activeFocus || filterPicker.popupOpen

    signal entryRequested(var entry)
    signal filterRequested(string value)
    signal addPersonalRequested()
    signal exportRequested()
    signal importRequested()
    signal returnFocusRequested()

    function focusSearch() {
        searchField.forceActiveFocus();
    }

    function clearSearch() {
        searchField.text = "";
    }

    function resetSelection() {
        resultList.currentIndex = entries.length > 0 ? 0 : -1;
        resultList.positionViewAtBeginning();
    }

    function reconcileSelection() {
        if (entries.length === 0)
            resultList.currentIndex = -1;
        else if (resultList.currentIndex < 0 || resultList.currentIndex >= entries.length)
            resultList.currentIndex = 0;
    }

    function moveSelection(delta) {
        if (entries.length === 0) {
            resultList.currentIndex = -1;
            return;
        }
        resultList.currentIndex = Math.max(0,
            Math.min(entries.length - 1, resultList.currentIndex + delta));
        resultList.positionViewAtIndex(resultList.currentIndex, ListView.Contain);
    }

    function activateSelection() {
        if (resultList.currentIndex >= 0 && resultList.currentIndex < entries.length)
            entryRequested(entries[resultList.currentIndex]);
    }

    onFilterChanged: Qt.callLater(resetSelection)
    onEntriesChanged: Qt.callLater(reconcileSelection)

    Column {
        anchors.fill: parent
        spacing: Style.space(10)

        Row {
            id: searchControls

            width: parent.width
            height: Style.space(40)
            spacing: Style.space(8)
            layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight

            TextField {
                id: searchField
                objectName: "librarySearchField"

                width: parent.width - filterPicker.width - addButton.width
                    - exportButton.width - importButton.width - parent.spacing * 4
                height: searchControls.height
                anchors.verticalCenter: parent.verticalCenter
                placeholderText: Presentation.searchPlaceholder(
                    root.language, root.numerals, root.pool.length)
                foreground: root.foreground
                font.family: root.interfaceFont
                Keys.onEscapePressed: {
                    text = "";
                    root.returnFocusRequested();
                }
                Keys.onDownPressed: {
                    resultList.forceActiveFocus();
                    resultList.currentIndex = root.entries.length > 0
                        ? Math.max(0, Math.min(root.entries.length - 1,
                            resultList.currentIndex)) : -1;
                }
                onTextChanged: Qt.callLater(root.resetSelection)
                onAccepted: {
                    if (root.entries.length > 0)
                        root.entryRequested(root.entries[0]);
                }
            }

            ScrollableDropdown {
                id: filterPicker

                width: Style.space(205)
                height: searchControls.height
                rowHeight: searchControls.height
                anchors.verticalCenter: parent.verticalCenter
                showLabel: false
                value: root.filter
                options: Presentation.libraryFilterOptions(root.language)
                theme: root.theme
                fontFamily: root.interfaceFont
                rightToLeft: root.rightToLeft
                onChanged: function(value) { root.filterRequested(value); }
            }

            PanelActionButton {
                id: addButton

                size: searchControls.height
                iconText: "+"
                tooltipText: Presentation.text("addPersonal", root.language)
                foreground: root.foreground
                hoverColor: root.accent
                fontFamily: root.contentFont
                fontSize: Style.font.subtitle
                focusable: true
                bordered: true
                enabled: Library.canAddPersonalEntry(root.state)
                onClicked: root.addPersonalRequested()
            }

            PanelActionButton {
                id: exportButton

                size: searchControls.height
                iconText: "↑"
                tooltipText: Presentation.text("exportPersonal", root.language)
                foreground: root.foreground
                hoverColor: root.accent
                fontFamily: root.contentFont
                fontSize: Style.font.subtitle
                focusable: true
                bordered: true
                enabled: root.state.personalEntries.length > 0
                onClicked: root.exportRequested()
            }

            PanelActionButton {
                id: importButton

                size: searchControls.height
                iconText: "↓"
                tooltipText: Presentation.text("importPersonal", root.language)
                foreground: root.foreground
                hoverColor: root.accent
                fontFamily: root.contentFont
                fontSize: Style.font.subtitle
                focusable: true
                bordered: true
                onClicked: root.importRequested()
            }
        }

        Rectangle {
            width: parent.width
            height: Style.space(18)
            radius: height / 2
            color: root.theme.surface

            Text {
                x: root.rightToLeft ? parent.width - width - Style.space(8) : Style.space(8)
                text: Presentation.localizeNumber(root.entries.length,
                    root.language, root.numerals) + " / "
                    + Presentation.localizeNumber(root.pool.length,
                        root.language, root.numerals)
                color: root.mutedForeground
                font.family: root.interfaceFont
                font.pixelSize: Style.font.bodySmall
            }

            Text {
                visible: root.notice !== ""
                x: root.rightToLeft ? Style.space(8) : parent.width - width - Style.space(8)
                text: root.notice
                color: root.theme.accent
                font.family: root.interfaceFont
                font.pixelSize: Style.font.bodySmall
            }
        }

        ListView {
            id: resultList
            objectName: "libraryResultList"

            width: parent.width
            height: parent.height - searchControls.height - Style.space(38)
            model: root.entries
            clip: true
            spacing: Style.space(5)
            boundsBehavior: Flickable.StopAtBounds
            currentIndex: root.entries.length > 0 ? 0 : -1
            Keys.onReturnPressed: root.activateSelection()
            Keys.onEnterPressed: root.activateSelection()
            Keys.onEscapePressed: root.focusSearch()

            Text {
                visible: root.entries.length === 0
                anchors.centerIn: parent
                text: root.filter === "Favorites" && searchField.text === ""
                    ? Presentation.text("noFavorites", root.language)
                    : (root.filter === "Personal" && searchField.text === ""
                        ? Presentation.text("noPersonal", root.language)
                        : Presentation.text("noResults", root.language))
                color: root.mutedForeground
                font.family: root.interfaceFont
                font.pixelSize: Style.font.subtitle
            }

            delegate: Rectangle {
                id: resultRow

                required property var modelData
                required property int index

                width: resultList.width
                height: Math.max(Style.space(64), resultContent.implicitHeight + Style.space(20))
                radius: root.theme.radius
                color: root.theme.libraryRowSurface(
                    index === resultList.currentIndex, rowHover.hovered)
                border.width: root.theme.borderWidth
                border.color: root.theme.libraryRowBorder(
                    index === resultList.currentIndex, rowHover.hovered)

                Behavior on color {
                    ColorAnimation { duration: root.theme.fastMotionDuration }
                }

                Rectangle {
                    visible: resultRow.index === resultList.currentIndex || rowHover.hovered
                    width: Style.space(2)
                    height: parent.height - Style.space(18)
                    x: root.rightToLeft ? parent.width - width : 0
                    anchors.verticalCenter: parent.verticalCenter
                    radius: width / 2
                    color: resultRow.index === resultList.currentIndex
                        ? root.theme.chapterMarker : root.theme.rowHoverMarker
                }

                Column {
                    id: resultContent

                    anchors.left: root.rightToLeft ? resultMeta.right : parent.left
                    anchors.right: root.rightToLeft ? parent.right : resultMeta.left
                    anchors.verticalCenter: parent.verticalCenter
                    anchors.leftMargin: Style.space(12)
                    anchors.rightMargin: Style.space(12)
                    spacing: Style.space(3)

                    Text {
                        width: parent.width
                        text: resultRow.modelData.arabic
                        textFormat: Text.PlainText
                        color: root.foreground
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
                        text: Presentation.categoryText(resultRow.modelData, root.language)
                        textFormat: Text.PlainText
                        color: root.mutedForeground
                        font.family: root.interfaceFont
                        font.pixelSize: Style.font.bodySmall
                        horizontalAlignment: root.language === "en"
                            ? Text.AlignLeft : Text.AlignRight
                        elide: Text.ElideRight
                    }
                }

                Column {
                    id: resultMeta

                    width: Style.space(58)
                    x: root.rightToLeft ? Style.space(10)
                        : parent.width - width - Style.space(10)
                    anchors.verticalCenter: parent.verticalCenter
                    spacing: Style.space(3)

                    Text {
                        width: parent.width
                        text: StateModel.isFavorite(root.state, resultRow.modelData.id) ? "★" : ""
                        color: root.accent
                        font.family: root.contentFont
                        font.pixelSize: Style.font.body
                        horizontalAlignment: Text.AlignHCenter
                    }

                    Text {
                        width: parent.width
                        text: root.rightToLeft
                            ? Presentation.localizeNumber(resultRow.modelData.repeatCount,
                                root.language, root.numerals) + "×"
                            : "×" + Presentation.localizeNumber(resultRow.modelData.repeatCount,
                                root.language, root.numerals)
                        color: root.mutedForeground
                        font.family: root.interfaceFont
                        font.pixelSize: Style.font.bodySmall
                        horizontalAlignment: Text.AlignHCenter
                    }
                }

                HoverHandler {
                    id: rowHover
                    cursorShape: Qt.PointingHandCursor
                    onHoveredChanged: if (hovered) resultList.currentIndex = resultRow.index
                }

                TapHandler { onTapped: root.entryRequested(resultRow.modelData) }
            }
        }
    }
}

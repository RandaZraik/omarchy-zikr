import "../lib/Library.js" as Library
import "../lib/Presentation.js" as Presentation
import QtQuick
import qs.Commons
import qs.Ui

Flickable {
    id: root

    property var entry: null
    property string collection: "Automatic"
    property string language: "ar"
    property string numerals: "Native"
    property string contentFont: Style.font.family
    property string arabicFont: "Noto Naskh Arabic"
    property string interfaceFont: Style.font.family
    property color foreground: Color.foreground
    property color accent: Color.accent
    property real textScale: 1
    property bool showTranslation: false
    property bool showTransliteration: false
    property bool showDetails: false
    property bool copied: false
    property int currentCount: 0
    property bool currentComplete: false
    property bool favorite: false

    readonly property bool rightToLeft: language === "ar"
    readonly property color mutedForeground: Util.alpha(foreground, 0.68)
    readonly property real desiredHeight: contentHeight
    readonly property string entryId: entry ? entry.id : ""

    signal previousRequested()
    signal nextRequested()
    signal copyRequested()
    signal countRequested()
    signal favoriteRequested()
    signal editRequested(var entry)
    signal detailsToggleRequested()

    contentWidth: width
    contentHeight: readerColumn.implicitHeight
    clip: true
    boundsBehavior: Flickable.StopAtBounds
    onEntryIdChanged: contentY = 0

    Column {
        id: readerColumn

        width: root.width
        spacing: Style.space(12)

        Text {
            visible: root.entry === null
            width: parent.width
            height: Style.space(180)
            text: root.collection === "Favorites"
                ? Presentation.text("noFavorites", root.language)
                : Presentation.text("noResults", root.language)
            color: root.mutedForeground
            font.family: root.rightToLeft ? root.arabicFont : root.contentFont
            font.pixelSize: Style.font.subtitle
            horizontalAlignment: Text.AlignHCenter
            verticalAlignment: Text.AlignVCenter
            wrapMode: Text.WordWrap
        }

        Item {
            visible: root.entry !== null
            width: parent.width
            height: visible ? Style.space(42) : 0

            Rectangle {
                width: Style.space(2)
                height: chapterLabel.implicitHeight
                x: root.rightToLeft ? parent.width - width : 0
                anchors.verticalCenter: parent.verticalCenter
                radius: width / 2
                color: Util.alpha(root.accent, 0.78)
            }

            Text {
                id: chapterLabel

                anchors.left: root.rightToLeft ? actionToolbar.right : parent.left
                anchors.right: root.rightToLeft ? parent.right : actionToolbar.left
                anchors.leftMargin: root.rightToLeft ? Style.space(14) : Style.space(10)
                anchors.rightMargin: root.rightToLeft ? Style.space(10) : Style.space(14)
                anchors.verticalCenter: parent.verticalCenter
                text: Presentation.categoryText(root.entry, root.language)
                textFormat: Text.PlainText
                color: root.mutedForeground
                font.family: root.interfaceFont
                font.pixelSize: Style.font.body
                font.bold: true
                horizontalAlignment: root.language === "en" ? Text.AlignLeft : Text.AlignRight
                elide: Text.ElideRight
            }

            BorderSurface {
                id: actionToolbar

                width: actionRow.implicitWidth + Style.space(14)
                height: Style.space(42)
                x: root.rightToLeft ? 0 : parent.width - width
                anchors.verticalCenter: parent.verticalCenter
                radius: height / 2
                color: "transparent"
                borderSpec: Border.flat(Util.alpha(root.foreground, 0.11), 1)

                Row {
                    id: actionRow

                    anchors.centerIn: parent
                    spacing: Style.space(4)
                    layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: root.rightToLeft ? "󰅂" : "󰅁"
                        tooltipText: Presentation.text("previous", root.language)
                        foreground: root.mutedForeground
                        hoverColor: root.foreground
                        fontFamily: root.contentFont
                        fontSize: Style.font.icon
                        onClicked: root.previousRequested()
                    }

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: "󰆏"
                        tooltipText: root.copied
                            ? Presentation.text("copied", root.language)
                            : Presentation.text("copy", root.language)
                        foreground: root.copied ? root.accent : root.foreground
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.icon
                        onClicked: root.copyRequested()
                    }

                    PanelActionButton {
                        visible: Library.isPersonalEntry(root.entry)
                        size: visible ? Style.space(34) : 0
                        iconText: "󰏫"
                        tooltipText: Presentation.text("editPersonal", root.language)
                        foreground: root.foreground
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.icon
                        onClicked: root.editRequested(root.entry)
                    }

                    Button {
                        width: Style.space(78)
                        height: Style.space(34)
                        text: Presentation.progressText(root.currentCount,
                            root.entry ? root.entry.repeatCount : 1,
                            root.language, root.numerals)
                        tooltipText: Presentation.text("tapToCount", root.language)
                        bordered: true
                        foreground: root.currentComplete ? root.accent : root.foreground
                        background: "transparent"
                        fontFamily: root.interfaceFont
                        fontSize: Style.font.body
                        onClicked: root.countRequested()
                    }

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: root.favorite ? "★" : "☆"
                        tooltipText: Presentation.text(
                            root.favorite ? "unfavorite" : "favorite", root.language)
                        foreground: root.favorite ? root.accent : root.foreground
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.subtitle
                        onClicked: root.favoriteRequested()
                    }

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: root.rightToLeft ? "󰅁" : "󰅂"
                        tooltipText: Presentation.text("next", root.language)
                        foreground: root.accent
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.icon
                        onClicked: root.nextRequested()
                    }
                }
            }
        }

        Text {
            visible: root.entry !== null
            width: parent.width - Style.space(24)
            x: Style.space(12)
            text: root.entry ? root.entry.arabic : ""
            color: root.foreground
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
            visible: root.showTranslation && root.entry && root.entry.translation !== ""
            width: parent.width
            height: translationText.implicitHeight + Style.space(18)

            Rectangle {
                width: Style.space(2)
                height: parent.height
                x: root.rightToLeft ? parent.width - width : 0
                radius: width / 2
                color: Util.alpha(root.accent, 0.72)
            }

            Text {
                id: translationText

                anchors.fill: parent
                anchors.leftMargin: root.rightToLeft ? Style.space(6) : Style.space(14)
                anchors.rightMargin: root.rightToLeft ? Style.space(14) : Style.space(6)
                anchors.topMargin: Style.space(7)
                anchors.bottomMargin: Style.space(7)
                text: root.entry ? root.entry.translation : ""
                color: Util.alpha(root.foreground, 0.82)
                font.family: root.contentFont
                font.pixelSize: Math.round(Style.font.subtitle * root.textScale)
                lineHeight: 1.34
                lineHeightMode: Text.ProportionalHeight
                wrapMode: Text.WordWrap
                textFormat: Text.PlainText
            }
        }

        Text {
            visible: root.showTransliteration && root.entry
                && root.entry.transliteration !== ""
            width: parent.width
            text: root.entry ? root.entry.transliteration : ""
            textFormat: Text.PlainText
            color: root.mutedForeground
            font.family: root.contentFont
            font.pixelSize: Math.round(Style.font.body * root.textScale)
            font.italic: true
            lineHeight: 1.25
            lineHeightMode: Text.ProportionalHeight
            wrapMode: Text.WordWrap
        }

        BorderSurface {
            visible: root.entry !== null && (!Library.isPersonalEntry(root.entry)
                || root.entry.personalNotes !== "")
            width: parent.width
            height: visible ? detailsHeader.height
                + (root.showDetails ? detailContent.implicitHeight + Style.space(28) : 0) : 0
            radius: Style.cornerRadius
            color: "transparent"
            borderSpec: Border.flat(
                Util.alpha(root.foreground, root.showDetails ? 0.17 : 0.11), 1)
            clip: true

            Item {
                id: detailsHeader

                width: parent.width
                height: Style.space(42)

                Text {
                    anchors.left: root.rightToLeft ? detailsChevron.right : parent.left
                    anchors.right: root.rightToLeft ? parent.right : detailsChevron.left
                    anchors.leftMargin: root.rightToLeft ? Style.space(10) : Style.space(14)
                    anchors.rightMargin: root.rightToLeft ? Style.space(14) : Style.space(10)
                    anchors.verticalCenter: parent.verticalCenter
                    text: Presentation.text(Library.isPersonalEntry(root.entry)
                        ? "notes" : "details", root.language)
                    color: root.showDetails ? root.foreground : root.mutedForeground
                    font.family: root.interfaceFont
                    font.pixelSize: Style.font.body
                    font.bold: root.showDetails
                    horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
                    elide: Text.ElideRight
                }

                Text {
                    id: detailsChevron

                    width: Style.space(34)
                    x: root.rightToLeft ? 0 : parent.width - width
                    anchors.verticalCenter: parent.verticalCenter
                    text: root.showDetails ? "⌃" : "⌄"
                    color: root.accent
                    font.family: root.contentFont
                    font.pixelSize: Style.font.subtitle
                    horizontalAlignment: Text.AlignHCenter
                }

                HoverHandler { cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: root.detailsToggleRequested() }
            }

            PanelSeparator {
                visible: root.showDetails
                width: parent.width - Style.space(24)
                x: Style.space(12)
                anchors.top: detailsHeader.bottom
                foreground: root.foreground
                strength: 0.12
            }

            Rectangle {
                visible: root.showDetails
                width: Style.space(2)
                anchors.top: detailsHeader.bottom
                anchors.bottom: parent.bottom
                anchors.topMargin: Style.space(12)
                anchors.bottomMargin: Style.space(12)
                x: root.rightToLeft ? parent.width - width - Style.space(7) : Style.space(7)
                radius: width / 2
                color: Util.alpha(root.accent, 0.72)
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
                    label: Presentation.text(Library.isPersonalEntry(root.entry)
                        ? "notes" : "source", root.language)
                    value: root.entry ? (root.language === "en" && root.entry.sourceEn
                        ? root.entry.sourceEn : root.entry.sourceAr) : ""
                    badge: root.entry && !Library.isPersonalEntry(root.entry)
                        ? root.entry.gradeAr : ""
                    foreground: Util.alpha(root.foreground, 0.9)
                    accent: root.accent
                    fontFamily: root.rightToLeft || !root.entry || !root.entry.sourceEn
                        ? root.arabicFont : root.contentFont
                    labelFontFamily: root.interfaceFont
                    badgeFontFamily: root.arabicFont
                    rightToLeft: root.rightToLeft || !root.entry || !root.entry.sourceEn
                    textScale: root.textScale
                }

                DetailBlock {
                    visible: root.entry
                        && (root.entry.virtueAr !== "" || root.entry.virtueEn !== "")
                    width: parent.width
                    label: Presentation.text("virtue", root.language)
                    value: root.entry ? (root.language === "en" && root.entry.virtueEn
                        ? root.entry.virtueEn : root.entry.virtueAr) : ""
                    foreground: Util.alpha(root.foreground, 0.9)
                    accent: root.accent
                    fontFamily: root.rightToLeft ? root.arabicFont : root.contentFont
                    labelFontFamily: root.interfaceFont
                    badgeFontFamily: root.arabicFont
                    rightToLeft: root.rightToLeft || !root.entry || !root.entry.virtueEn
                    showDivider: true
                    textScale: root.textScale
                }
            }
        }

        Item { width: 1; height: Style.space(4) }
    }
}

import "../lib/Library.js" as Library
import "../lib/Presentation.js" as Presentation
import QtQuick
import qs.Commons
import qs.Ui

Flickable {
    id: root

    required property ZikrTheme theme
    property var entry: null
    property string collection: "Automatic"
    property string language: "ar"
    property string numerals: "Native"
    property string contentFont: Style.font.family
    property string arabicFont: "Noto Naskh Arabic"
    property string interfaceFont: Style.font.family
    property real textScale: 1
    property bool showTranslation: false
    property bool showTransliteration: false
    property bool showDetails: false
    property bool copied: false
    property int currentCount: 0
    property bool currentComplete: false
    property bool favorite: false

    readonly property bool rightToLeft: language === "ar"
    readonly property color foreground: theme.text
    readonly property color accent: theme.accent
    readonly property color mutedForeground: theme.mutedText
    readonly property real desiredHeight: contentHeight
    readonly property string virtueText: !entry ? ""
        : language === "en" && entry.virtueEn ? entry.virtueEn : entry.virtueAr || ""
    readonly property string sourceText: !entry ? ""
        : language === "en" && entry.sourceEn ? entry.sourceEn : entry.sourceAr || ""
    readonly property string gradeText: entry && !Library.isPersonalEntry(entry)
        ? entry.gradeAr || "" : ""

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
    onEntryChanged: contentY = 0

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
                color: root.theme.chapterMarker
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
                color: root.theme.categoryText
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
                radius: root.theme.radius
                color: root.theme.controlSurface
                borderSpec: Border.none()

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
                        foreground: root.copied ? root.accent : root.mutedForeground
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
                        foreground: root.mutedForeground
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
                        background: root.theme.transparent
                        fontFamily: root.interfaceFont
                        fontSize: Style.font.body
                        onClicked: root.countRequested()
                    }

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: root.favorite ? "★" : "☆"
                        tooltipText: Presentation.text(
                            root.favorite ? "unfavorite" : "favorite", root.language)
                        foreground: root.favorite ? root.accent : root.mutedForeground
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.subtitle
                        onClicked: root.favoriteRequested()
                    }

                    PanelActionButton {
                        size: Style.space(34)
                        iconText: root.rightToLeft ? "󰅁" : "󰅂"
                        tooltipText: Presentation.text("next", root.language)
                        foreground: root.mutedForeground
                        hoverColor: root.accent
                        fontFamily: root.contentFont
                        fontSize: Style.font.icon
                        onClicked: root.nextRequested()
                    }
                }
            }
        }

        Item {
            visible: root.entry !== null
            width: parent.width
            height: visible ? Math.max(root.theme.readingStageMinHeight,
                arabicText.implicitHeight + Style.space(24)) : 0

            Text {
                id: arabicText

                width: parent.width - root.theme.readingStageHorizontalInset * 2
                anchors.centerIn: parent
                text: root.entry ? root.entry.arabic : ""
                color: root.theme.devotionalText
                font.family: root.arabicFont
                font.pixelSize: Math.round(Style.font.displayLarge
                    * root.theme.readingTextScale * root.textScale)
                font.weight: Font.Medium
                lineHeight: 1.32
                lineHeightMode: Text.ProportionalHeight
                wrapMode: Text.WordWrap
                horizontalAlignment: Text.AlignHCenter
                textFormat: Text.PlainText
            }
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
                color: root.theme.accentRail
            }

            Text {
                id: translationText

                anchors.fill: parent
                anchors.leftMargin: root.rightToLeft ? Style.space(6) : Style.space(14)
                anchors.rightMargin: root.rightToLeft ? Style.space(14) : Style.space(6)
                anchors.topMargin: Style.space(7)
                anchors.bottomMargin: Style.space(7)
                text: root.entry ? root.entry.translation : ""
                color: root.theme.bodyText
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

        Rectangle {
            visible: root.entry !== null && (!Library.isPersonalEntry(root.entry)
                || root.entry.personalNotes !== "")
            width: parent.width
            height: visible ? detailsHeader.height
                + (root.showDetails ? detailContent.implicitHeight + Style.space(18) : 0) : 0
            radius: root.theme.radius
            color: detailsHover.hovered
                ? root.theme.disclosureHoverSurface : root.theme.disclosureSurface
            clip: true

            Behavior on color {
                ColorAnimation { duration: root.theme.fastMotionDuration }
            }

            Item {
                id: detailsHeader

                width: parent.width
                height: Style.space(40)

                Row {
                    x: root.rightToLeft ? parent.width - width - Style.space(16)
                        : Style.space(16)
                    anchors.verticalCenter: parent.verticalCenter
                    spacing: Style.space(5)
                    layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight

                    Text {
                        id: detailsTitle

                        text: Presentation.text(Library.isPersonalEntry(root.entry)
                            ? "notes" : "details", root.language)
                        color: root.theme.categoryText
                        font.family: root.interfaceFont
                        font.pixelSize: Style.font.body
                        font.weight: Font.DemiBold
                    }

                    Rectangle {
                        visible: root.gradeText !== ""
                        width: Style.space(3)
                        height: width
                        radius: width / 2
                        anchors.verticalCenter: detailsTitle.verticalCenter
                        color: root.theme.gradeText
                    }

                    Text {
                        visible: root.gradeText !== ""
                        anchors.baseline: detailsTitle.baseline
                        text: root.gradeText
                        color: root.theme.gradeText
                        font.family: root.arabicFont
                        font.pixelSize: Style.font.bodySmall
                        font.weight: Font.DemiBold
                    }
                }

                Text {
                    id: detailsChevron

                    width: Style.space(32)
                    x: root.rightToLeft ? 0 : parent.width - width
                    anchors.verticalCenter: parent.verticalCenter
                    text: root.showDetails ? "⌃" : "⌄"
                    color: root.accent
                    font.family: root.contentFont
                    font.pixelSize: Style.font.body
                    horizontalAlignment: Text.AlignHCenter
                }

                HoverHandler {
                    id: detailsHover
                    cursorShape: Qt.PointingHandCursor
                }
                TapHandler { onTapped: root.detailsToggleRequested() }
            }

            Column {
                id: detailContent

                visible: root.showDetails
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: detailsHeader.bottom
                anchors.leftMargin: Style.space(16)
                anchors.rightMargin: Style.space(16)
                spacing: Style.space(12)

                Text {
                    width: parent.width
                    text: root.sourceText
                    color: root.theme.metadataValue
                    font.family: root.rightToLeft || !root.entry || !root.entry.sourceEn
                        ? root.arabicFont : root.contentFont
                    font.pixelSize: Math.round(Style.font.body * root.textScale)
                    lineHeight: 1.28
                    lineHeightMode: Text.ProportionalHeight
                    wrapMode: Text.WordWrap
                    textFormat: Text.PlainText
                    horizontalAlignment: root.rightToLeft || !root.entry
                        || !root.entry.sourceEn ? Text.AlignRight : Text.AlignLeft
                }

                Column {
                    visible: root.virtueText !== ""
                    width: parent.width
                    spacing: Style.space(4)

                    Text {
                        width: parent.width
                        text: Presentation.text("virtue", root.language)
                        color: root.theme.categoryText
                        font.family: root.interfaceFont
                        font.pixelSize: Style.font.bodySmall
                        font.weight: Font.DemiBold
                        horizontalAlignment: root.rightToLeft
                            ? Text.AlignRight : Text.AlignLeft
                    }

                    Text {
                        width: parent.width
                        text: root.virtueText
                        color: root.theme.bodyText
                        font.family: root.rightToLeft
                            ? root.arabicFont : root.contentFont
                        font.pixelSize: Math.round(Style.font.body * root.textScale)
                        lineHeight: 1.28
                        lineHeightMode: Text.ProportionalHeight
                        wrapMode: Text.WordWrap
                        textFormat: Text.PlainText
                        horizontalAlignment: root.rightToLeft || !root.entry
                            || !root.entry.virtueEn ? Text.AlignRight : Text.AlignLeft
                    }
                }
            }
        }

        Item { width: 1; height: Style.space(2) }
    }
}

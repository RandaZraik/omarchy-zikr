import "../lib/Library.js" as Library
import "../lib/Presentation.js" as Presentation
import QtQuick
import QtQuick.Controls as QQC
import qs.Commons
import qs.Ui

FocusScope {
    id: root

    property string language: "ar"
    property string contentFont: Style.font.family
    property string arabicFont: "Noto Naskh Arabic"
    property color foreground: Color.foreground
    property color accent: Color.accent
    property string editingId: ""
    property bool deleteConfirmOpen: false
    readonly property bool rightToLeft: language === "ar"
    signal saveRequested(string id, var values)
    signal cancelRequested()
    signal deleteRequested(string id)
    signal closeRequested()

    function load(entry) {
        var draft = Library.personalEntryDraft(entry);
        editingId = draft.id;
        arabicField.text = draft.arabic;
        titleField.text = draft.title;
        translationField.text = draft.translation;
        notesField.text = draft.notes;
        repeatField.value = draft.repeatCount;
        categoryPicker.value = draft.category;
        includeToggle.checked = draft.includeInRotation;
        validationText.text = "";
        deleteConfirmOpen = false;
        formFlick.contentY = 0;
        Qt.callLater(arabicField.forceEditorFocus);
    }

    function values() {
        return {
            arabic: arabicField.text,
            title: titleField.text,
            translation: translationField.text,
            notes: notesField.text,
            repeatCount: repeatField.value,
            category: categoryPicker.value,
            includeInRotation: includeToggle.checked
        };
    }

    function save() {
        var draft = values();
        var validationError = Library.personalEntryValidationError(draft);
        if (validationError !== "") {
            validationText.text = Presentation.text(validationError, root.language);
            arabicField.forceEditorFocus();
            return;
        }
        validationText.text = "";
        root.saveRequested(root.editingId, draft);
    }

    function handleKey(event) {
        if (!root.deleteConfirmOpen) {
            if (event.key === Qt.Key_Escape) {
                root.closeRequested();
                event.accepted = true;
            }
            return;
        }
        if (deleteConfirm.handleKey(event))
            event.accepted = true;
    }

    Keys.priority: Keys.BeforeItem
    Keys.onPressed: function(event) { root.handleKey(event); }

    Flickable {
        id: formFlick

        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        anchors.bottom: footer.top
        anchors.bottomMargin: Style.space(10)
        contentWidth: width
        contentHeight: form.implicitHeight
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        QQC.ScrollBar.vertical: QQC.ScrollBar {
            policy: QQC.ScrollBar.AsNeeded
        }

        Column {
            id: form

            width: formFlick.width
            spacing: Style.space(12)

            Item {
                width: parent.width
                height: Style.space(38)

                Text {
                    x: root.rightToLeft ? parent.width - width : 0
                    anchors.verticalCenter: parent.verticalCenter
                    text: Presentation.text(root.editingId === "" ? "addPersonal" : "editPersonal", root.language)
                    color: root.foreground
                    font.family: root.language === "ar" ? root.arabicFont : root.contentFont
                    font.pixelSize: Style.font.subtitle
                    font.bold: true
                }

                Button {
                    x: root.rightToLeft ? 0 : parent.width - width
                    anchors.verticalCenter: parent.verticalCenter
                    height: Style.space(34)
                    text: Presentation.text("cancel", root.language)
                    foreground: root.foreground
                    fontFamily: root.contentFont
                    focusable: true
                    onClicked: root.cancelRequested()
                }
            }

            FormTextArea {
                id: arabicField
                objectName: "personalArabicField"

                width: parent.width
                label: Presentation.text("personalText", root.language)
                fieldHeight: Style.space(120)
                foreground: root.foreground
                accent: root.accent
                fontFamily: root.arabicFont
                fontSize: Style.font.subtitle
                rightToLeft: true
            }

            TextField {
                id: titleField
                objectName: "personalTitleField"

                width: parent.width
                placeholderText: Presentation.text("personalTitle", root.language)
                foreground: root.foreground
                font.family: root.language === "ar" ? root.arabicFont : root.contentFont
                horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
            }

            Row {
                width: parent.width
                height: Math.max(categoryColumn.implicitHeight, repeatField.implicitHeight)
                spacing: Style.space(10)
                layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight

                Column {
                    id: categoryColumn

                    width: parent.width - repeatField.width - parent.spacing
                    spacing: Style.space(6)

                    Text {
                        width: parent.width
                        text: Presentation.text("personalCategory", root.language)
                        color: root.foreground
                        font.family: root.language === "ar" ? root.arabicFont : root.contentFont
                        font.pixelSize: Style.font.bodySmall
                        font.bold: true
                        horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
                    }

                    ScrollableDropdown {
                        id: categoryPicker
                        objectName: "personalCategoryPicker"

                        width: parent.width
                        showLabel: false
                        options: Presentation.personalCategoryOptions(root.language)
                        value: "General"
                        foreground: root.foreground
                        fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                        rightToLeft: root.rightToLeft
                        onChanged: function(value) { categoryPicker.value = value; }
                    }
                }

                NumberField {
                    id: repeatField
                    objectName: "personalRepeatField"

                    width: Style.space(150)
                    label: Presentation.text("personalRepeat", root.language)
                    from: 1
                    to: 1000
                    value: 1
                    foreground: root.foreground
                    accent: root.accent
                    fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                    onModified: function(value) { repeatField.value = value; }
                }
            }

            Toggle {
                id: includeToggle
                objectName: "personalRotationToggle"

                width: parent.width
                label: Presentation.text("includeRotation", root.language)
                checked: false
                foreground: root.foreground
                accent: root.accent
                fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                onClicked: checked = !checked
            }

            FormTextArea {
                id: translationField
                objectName: "personalTranslationField"

                width: parent.width
                label: Presentation.text("personalTranslation", root.language)
                foreground: root.foreground
                accent: root.accent
                fontFamily: root.contentFont
                rightToLeft: false
            }

            FormTextArea {
                id: notesField
                objectName: "personalNotesField"

                width: parent.width
                label: Presentation.text("personalNotes", root.language)
                fieldHeight: Style.space(76)
                foreground: root.foreground
                accent: root.accent
                fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                rightToLeft: root.rightToLeft
            }

            Item {
                width: 1
                height: Style.space(8)
            }
        }
    }

    Column {
        id: footer

        anchors.left: parent.left
        anchors.right: parent.right
        anchors.bottom: parent.bottom
        spacing: Style.space(5)

        Text {
            id: validationText

            visible: text !== ""
            width: parent.width
            color: Color.urgent
            font.family: root.language === "ar" ? root.arabicFont : root.contentFont
            font.pixelSize: Style.font.bodySmall
            horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
        }

        Row {
            width: parent.width
            height: Style.space(38)
            spacing: Style.space(10)
            layoutDirection: root.rightToLeft ? Qt.RightToLeft : Qt.LeftToRight

            Button {
                id: saveButton
                objectName: "personalSaveButton"
                height: parent.height
                text: Presentation.text("save", root.language)
                selected: true
                foreground: root.foreground
                accent: root.accent
                fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                focusable: true
                onClicked: root.save()
            }

            Button {
                id: deleteButton
                objectName: "personalDeleteButton"
                visible: root.editingId !== ""
                height: parent.height
                text: Presentation.text("deletePersonal", root.language)
                bordered: true
                foreground: Color.urgent
                accent: Color.urgent
                fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
                focusable: true
                onClicked: {
                    deleteConfirm.selectedIndex = 0;
                    root.deleteConfirmOpen = true;
                }
            }
        }
    }

    ConfirmDialog {
        id: deleteConfirm
        objectName: "personalDeleteConfirm"

        anchors.fill: parent
        z: 20
        opened: root.deleteConfirmOpen
        message: Presentation.text("deletePersonalPrompt", root.language)
        cancelText: Presentation.text("cancel", root.language)
        confirmText: Presentation.text("deletePersonal", root.language)
        foreground: root.foreground
        selectedText: root.accent
        fontFamily: root.language === "ar" ? root.arabicFont : root.contentFont
        onCanceled: root.deleteConfirmOpen = false
        onConfirmed: {
            root.deleteConfirmOpen = false;
            root.deleteRequested(root.editingId);
        }
    }
}

frappe.provide("invoice_helper");

invoice_helper.show_move_file_dialog = function (pending_document, pending_file) {
    if (!pending_file) return;

    const d = new frappe.ui.Dialog({
        title: __("Attach File to Document"),
        fields: [
            {
                fieldname: "document_type",
                label: __("Document Type"),
                fieldtype: "Link",
                options: "DocType",
                default: "Purchase Invoice",
                reqd: 1,
                onchange: () => {
                    const document_type = d.get_value("document_type");
                    d.fields_dict.document.df.options = document_type;
                    d.fields_dict.document.refresh();
                    d.set_value("document", "");
                },
            },
            {
                fieldname: "document",
                label: __("Document"),
                fieldtype: "Link",
                options: "Purchase Invoice",
                reqd: 1,
            },
        ],
        primary_action_label: __("Attach"),
        primary_action: async (values) => {
            if (!values?.document || !values?.document_type) return;
            d.hide();
            try {
                const result = await frappe.xcall(
                    "invoice_helper.api.move_pending_document_file",
                    {
                        pending_document,
                        document_type: values.document_type,
                        document: values.document,
                    }
                );
                if (result?.file) {
                    frappe.show_alert({
                        message: __("File attached successfully"),
                        indicator: "green",
                    });
                }
            } catch (err) {
                frappe.show_alert({
                    message: __("Could not attach file from Pending Document: {0}", [err || ""]),
                    indicator: "orange",
                });
            }
        },
    });

    d.show();
};

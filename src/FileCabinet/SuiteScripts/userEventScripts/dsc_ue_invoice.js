/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define([
  "N/email",
  "N/runtime",
  "N/render",
  "N/record",
  "N/search",
  "./dsc_email_template",
], function (email, runtime, render, record, search, emailTemplate) {
  function afterSubmit(context) {
    const title = "afterSubmit :: ";
    try {
      if (
        context.type !== context.UserEventType.CREATE &&
        context.type !== context.UserEventType.EDIT &&
        context.type !== context.UserEventType.APPROVE
      ) {
        return;
      }

      const invoice = context.newRecord;
      const emailAlreadySent = invoice.getValue({
        fieldId: "custbody_dsc_email_sent",
      });

      if (emailAlreadySent == true) return;
      const approvalStatus = invoice.getValue({
        fieldId: "approvalstatus",
      });
      if (approvalStatus != 2) return;

      const customerId = invoice.getValue({
        fieldId: "entity",
      });
      const invoiceId = invoice.getValue({
        fieldId: "tranid",
      });
      const senderId = runtime.getCurrentScript().getParameter({
        name: "custscript_dsc_sender_id",
      });

      if (!customerId || !invoiceId || !senderId) return;

      log.debug({
        title: title + "received details",
        details: `${approvalStatus} | ${customerId} | ${invoiceId} | ${senderId}`,
      });

      const emailSubject = `Invoice #${invoiceId} Approved`;

      const customerData = search.lookupFields({
        type: search.Type.CUSTOMER,
        id: customerId,
        columns: [
          "email",
          "isperson",
          "salutation",
          "firstname",
          "companyname",
        ],
      });

      const recipientEmail =
        invoice.getValue({ fieldId: "email" }) || customerData.email;
      if (!recipientEmail) return;

      log.debug({
        title: title + "received email",
        details: `${recipientEmail} `,
      });
      let customerName = "";
      if (customerData.isperson) {
        const salutation = customerData.salutation;
        const firstName = customerData.firstname || "";
        customerName =
          `${salutation ? salutation + " " : ""}${firstName}`.trim();
      } else {
        customerName = customerData.companyname || "Valued Customer";
      }

      const totalAmount = invoice.getValue({ fieldId: "total" }) || "0.00";
      const dueDate = invoice.getText({ fieldId: "duedate" }) || "Upon Receipt";

      const invoicePdf = render.transaction({
        entityId: invoice.id,
        printMode: render.PrintMode.PDF,
      });

      const htmlBody = emailTemplate.buildInvoiceEmail(
        customerName,
        invoiceId,
        totalAmount,
        dueDate,
      );

      email.send({
        author: senderId,
        recipients: customerId,
        subject: emailSubject,
        body: htmlBody,
        attachments: [invoicePdf],
        relatedRecords: {
          entityId: customerId,
          transactionId: invoice.id,
        },
      });

      record.submitFields({
        type: record.Type.INVOICE,
        id: invoice.id,
        values: {
          custbody_dsc_email_sent: true,
        },
      });
    } catch (error) {
      log.error({ title: title + "Error", details: error.message });
    }
  }

  return {
    afterSubmit,
  };
});

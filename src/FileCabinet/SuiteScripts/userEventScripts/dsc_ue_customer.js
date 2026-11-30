/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define(["N/email", "N/runtime", "N/search", "./dsc_email_template"], function (
  email,
  runtime,
  search,
  emailTemplate,
) {
  function afterSubmit(context) {
    const title = "afterSubmit :: ";
    try {
      if (
        context.type !== context.UserEventType.CREATE &&
        context.type !== context.UserEventType.EDIT
      ) {
        return;
      }

      const customer = context.newRecord;
      const customerStatus = customer.getValue({ fieldId: "entitystatus" });
      const customerEmail = customer.getValue({ fieldId: "email" });
      const senderId = runtime.getCurrentScript().getParameter({
        name: "custscript_email_id",
      });

      if (!senderId || !customerEmail || customerStatus != 13) return;

      const welcomeMessageSearch = search.create({
        type: search.Type.MESSAGE,
        filters: [
          ["recipient", "anyof", customer.id],
          "AND",
          ["subject", "contains", "Welcome aboard"],
        ],
      });

      const alreadySentCount = welcomeMessageSearch.runPaged().count;
      if (alreadySentCount > 0) return;

      const isPerson = customer.getValue({ fieldId: "isperson" });
      let name = "";
      if (isPerson === "T") {
        const salutation = customer.getValue({ fieldId: "salutation" });
        const firstName = customer.getValue({ fieldId: "firstname" });
        name = `${salutation ? salutation : ""}${firstName}`.trim();
      } else if (isPerson == "F") {
        name = customer.getValue({
          fieldId: "companyname",
        });
      }

      const phone = customer.getValue({ fieldId: "phone" }) || "not provided";

      const htmlBody = emailTemplate.buildWelcomeEmail(
        name,
        customerEmail,
        phone,
      );

      email.send({
        author: senderId,
        body: htmlBody,
        recipients: customer.id,
        subject: "Welcome aboard",
        relatedRecords: {
          entityId: customer.id,
        },
      });
    } catch (error) {
      log.error({
        title: title + "Error",
        details: error.message,
      });
    }
  }

  return {
    afterSubmit,
  };
});

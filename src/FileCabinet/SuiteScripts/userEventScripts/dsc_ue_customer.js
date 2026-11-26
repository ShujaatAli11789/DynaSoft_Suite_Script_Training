/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define(["N/email", "N/runtime"], function (email, runtime) {
  function afterSubmit(context) {
    const title = "afterSubmit :: ";
    try {
      if (context.type != context.UserEventType.CREATE) return;

      const customer = context.newRecord;
      const isPerson = customer.getValue({ fieldId: "isperson" });
      let name = "";
      if (isPerson === "T") {
        name =
          customer.getValue({ fieldId: "salutation" }) +
          ". " +
          customer.getValue({
            fieldId: "firstname",
          });
      } else if (isPerson == "F") {
        name = customer.getValue({
          fieldId: "companyname",
        });
      }
      const customerEmail = customer.getValue({ fieldId: "email" });
      const phone = customer.getValue({ fieldId: "phone" }) || "not provided";

      const senderId = runtime.getCurrentScript().getParameter({
        name: "custscript_email_id",
      });
      log.debug({
        title: title + "Revcieved Cusotmer Data",
        details: `Name: ${name} | Phone: ${phone} | senderId: ${senderId} | Email: ${customerEmail} `,
      });
      if (!senderId || !customerEmail) return;
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <p>Welcome aboard, <strong>${name}</strong>!</p>
          <p>Your customer account has been created with the following details:</p>
          <table style="border-collapse: collapse; width: 100%; max-width: 500px;">
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; background-color: #f9f9f9; font-weight: bold; width: 35%;">Name</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; background-color: #f9f9f9; font-weight: bold;">Email</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${customerEmail}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; background-color: #f9f9f9; font-weight: bold;">Phone</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${phone}</td>
            </tr>
          </table>
        </div>
      `;
      email.send({
        author: senderId,
        body: htmlBody,
        recipients: customer.id,
        subject: "Welcome aboard",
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

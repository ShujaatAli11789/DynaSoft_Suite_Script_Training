/**
 * @NApiVersion 2.1
 */

define([], function () {
  function buildWelcomeEmail(name, email, phone) {
    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6f9; padding: 32px 16px; font-family: 'Segoe UI', Arial, sans-serif;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0;">
              <!-- Top Brand Header -->
              <tr>
                <td style="background-color: #1e293b; padding: 28px 32px; text-align: left;">
                  <p style="margin: 0; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; color: #38bdf8; font-weight: 600;">Account Activated</p>
                  <h1 style="margin: 6px 0 0 0; font-size: 22px; color: #ffffff; font-weight: 600;">Welcome aboard, ${name}!</h1>
                </td>
              </tr>

              <!-- Body Copy & Info Table -->
              <tr>
                <td style="padding: 28px 32px; color: #334155; font-size: 14px; line-height: 1.6;">
                  <p style="margin: 0 0 20px 0;">We're excited to have you with us. Your customer profile is now active with the following registered details:</p>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 6px;">
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; width: 32%;">Customer Name</td>
                      <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">Email Address</td>
                      <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0284c7;">${email}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">Phone Number</td>
                      <td style="padding: 12px 16px; color: #0f172a;">${phone}</td>
                    </tr>
                  </table>

                  <p style="margin: 22px 0 0 0; font-size: 13px; color: #64748b;">If any of these details need to be updated, simply reply to this email and our team will take care of it.</p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #f8fafc; padding: 16px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
                  This is an automated onboarding confirmation.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  function buildInvoiceEmail(name, invoiceId, totalAmount, dueDate) {
    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6f9; padding: 32px 16px; font-family: 'Segoe UI', Arial, sans-serif;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0;">
              <!-- Top Brand Header -->
              <tr>
                <td style="background-color: #1e293b; padding: 28px 32px; text-align: left;">
                  <p style="margin: 0; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; color: #34d399; font-weight: 600;">Invoice Approved</p>
                  <h1 style="margin: 6px 0 0 0; font-size: 22px; color: #ffffff; font-weight: 600;">Invoice #${invoiceId}</h1>
                </td>
              </tr>

              <!-- Body Copy & Summary Table -->
              <tr>
                <td style="padding: 28px 32px; color: #334155; font-size: 14px; line-height: 1.6;">
                  <p style="margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
                  <p style="margin: 0 0 20px 0;">Your invoice has been approved and is attached to this email as a PDF for your records. Here is a quick summary:</p>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 6px;">
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; width: 36%;">Invoice Number</td>
                      <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">#${invoiceId}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">Total Amount</td>
                      <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${totalAmount}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 16px; background-color: #f8fafc; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b;">Due Date</td>
                      <td style="padding: 12px 16px; color: #0284c7; font-weight: 600;">${dueDate}</td>
                    </tr>
                  </table>

                  <p style="margin: 22px 0 0 0; font-size: 13px; color: #64748b;">Please refer to the attached PDF document for itemized billing details. Reply directly to this email if you have any questions.</p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #f8fafc; padding: 16px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
                  This is an automated billing notification.
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  return {
    buildWelcomeEmail,
    buildInvoiceEmail,
  };
});
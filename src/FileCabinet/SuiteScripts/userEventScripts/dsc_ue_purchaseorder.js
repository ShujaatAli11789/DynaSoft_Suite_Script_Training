/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define(["N/search", "N/error"], function (search, error) {
  function beforeSubmit(context) {
    const title = "beforeSubmit :: ";
    try {
      const { newRecord: purchaseOrder, type, UserEventType } = context;

      if (type === UserEventType.CREATE || type === UserEventType.EDIT) {
        const vendorId = purchaseOrder.getValue({
          fieldId: "entity",
        });

        if (!vendorId) return;

        const vendorObj = search.lookupFields({
          type: search.Type.VENDOR,
          id: vendorId,
          columns: ["custentity_dsc_purchasing_limit"],
        });

        const rawLimit = vendorObj?.custentity_dsc_purchasing_limit;
        const purchasingLimit = Number(rawLimit);

        if (
          rawLimit === "" ||
          rawLimit === null ||
          rawLimit === undefined ||
          Number.isNaN(purchasingLimit) ||
          purchasingLimit <= 0
        ) {
          return;
        }

        const total = Number(purchaseOrder.getValue({ fieldId: "total" })) || 0;

        if (total > purchasingLimit) {
          throw error.create({
            name: "PURCHASE_LIMIT_EXCEEDED",
            message: `Your current total (${total}) has exceeded the vendor's purchasing limit (${purchasingLimit}).`,
            notifyOff: true,
          });
        }
      }
    } catch (err) {
      log.error({ title: title + "Error", details: err.message });

      if (err.name === "PURCHASE_LIMIT_EXCEEDED") {
        throw err.message;
      }
    }
  }

  return {
    beforeSubmit,
  };
});

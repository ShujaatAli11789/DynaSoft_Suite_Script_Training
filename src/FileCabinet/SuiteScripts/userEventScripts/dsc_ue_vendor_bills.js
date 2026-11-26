/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define(["N/search", "N/error"], function (search, error) {
  function beforeSubmit(context) {
    const title = "beforeSubmit :: ";
    const { type, UserEventType, newRecord } = context;

    try {
      if (type !== UserEventType.CREATE && type !== UserEventType.COPY) {
        return;
      }

      const poIds = [];
      const sublists = ["item", "expense"];
      for (let sublistId of sublists) {
        const lineCount = newRecord.getLineCount({ sublistId });
        for (let i = 0; i < lineCount; i++) {
          const orderDoc = newRecord.getSublistValue({
            sublistId,
            fieldId: "orderdoc",
            line: i,
          });
          if (orderDoc) poIds.push(String(orderDoc));
        }
      }

      const uniquePos = [...new Set(poIds)];
      log.debug({
        title: title + "Linked POs Found",
        details: { type, uniquePos },
      });

      if (uniquePos.length === 0) return;

      // 3. Filter to POs where custbody_allow_multiple_bills is NOT checked
      const restrictedPOs = [];
      for (let i = 0; i < uniquePos.length; i++) {
        const poId = uniquePos[i];
        const poFields = search.lookupFields({
          type: search.Type.PURCHASE_ORDER,
          id: poId,
          columns: ["custbody_allow_multiple_bills"],
        });

        log.debug({
          title: title + "PO Checkbox Check",
          details: {
            poId,
            allowMultiple: poFields.custbody_allow_multiple_bills,
          },
        });

        if (!poFields.custbody_allow_multiple_bills) {
          restrictedPOs.push(poId);
        }
      }

      if (restrictedPOs.length === 0) return;

      const billSearch = search.create({
        type: search.Type.VENDOR_BILL,
        filters: [
          ["mainline", "is", "F"],
          "AND",
          ["appliedtotransaction", "anyof", restrictedPOs],
        ],
        columns: ["tranid", "appliedtotransaction"],
      });

      const existingBills = billSearch.run().getRange({ start: 0, end: 1 });
      log.debug({
        title: title + "Existing Bills Search",
        details: { restrictedPOs, foundCount: existingBills.length },
      });

      if (existingBills.length > 0) {
        throw error.create({
          name: "DUPLICATE_VENDOR_BILL",
          message:
            "Cannot create Vendor Bill: a Vendor Bill already exists for this Purchase Order and multiple bills are not allowed.",
          notifyOff: true,
        });
      }
    } catch (e) {
      log.error({
        title: title + "ERROR",
        details: e.message,
      });

      if (e.name === "DUPLICATE_VENDOR_BILL") throw e.message;
    }
  }

  return {
    beforeSubmit,
  };
});

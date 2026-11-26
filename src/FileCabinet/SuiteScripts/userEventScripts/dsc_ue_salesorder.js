/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */

define(["N/ui/serverWidget", "N/search", "N/runtime", "N/record"], function (
  serverWidget,
  search,
  runtime,
  record,
) {
  function beforeLoad(context) {
    const title = "beforeLoad :: ";
    const { newRecord: salesOrder, form, type, UserEventType } = context;

    try {
      if (type == UserEventType.CREATE) {
        const dateObj = salesOrder.getValue({
          fieldId: "trandate",
        });

        if (dateObj) {
          salesOrder.setValue({
            fieldId: "custbody_so_created_date",
            value: dateObj,
          });
        }
      }

      if (type == UserEventType.CREATE || type == UserEventType.EDIT) {
        const fieldsToDisabled = [
          "custbody_so_created_date",
          "custbody_so_total_qty",
          "custbody_so_total_lines",
          "custbody_so_total_amount",
        ];

        for (let i = 0; i < fieldsToDisabled.length; i++) {
          const fieldid = fieldsToDisabled[i];
          const fieldToDisabled = form.getField({ id: fieldid });

          if (fieldToDisabled) {
            fieldToDisabled.updateDisplayType({
              displayType: serverWidget.FieldDisplayType.DISABLED,
            });
          } else {
            log.debug({
              title: title + "Missing Field",
              details: "Field not Found: " + fieldid,
            });
          }
        }
      }
    } catch (error) {
      log.error({
        title: title + "Error",
        details: error.message,
      });
    }
  }

  function beforeSubmit(context) {
    const title = "beforeSubmit :: ";
    try {
      const { newRecord: salesOrder, type, UserEventType } = context;

      if (type == UserEventType.CREATE || type == UserEventType.EDIT) {
        const lineCount = salesOrder.getLineCount({
          sublistId: "item",
        });

        let totalAmount = 0;
        let totalQuantity = 0;

        let totalItems = [];
        let totalItemsType = [];

        for (let i = 0; i < lineCount; i++) {
          const lineItemQty =
            Number(
              salesOrder.getSublistValue({
                sublistId: "item",
                fieldId: "quantity",
                line: i,
              }),
            ) || 0;
          totalQuantity += lineItemQty;

          const lineItemAmount =
            Number(
              salesOrder.getSublistValue({
                sublistId: "item",
                fieldId: "amount",
                line: i,
              }),
            ) || 0;
          totalAmount += lineItemAmount;
          const lineItemId = salesOrder.getSublistValue({
            sublistId: "item",
            fieldId: "item",
            line: i,
          });
          const lineItemType = salesOrder.getSublistValue({
            sublistId: "item",
            fieldId: "itemtype",
            line: i,
          });

          if (lineItemId) {
            log.debug({
              title: title + "line item id",
              details: lineItemId,
            });
            totalItems.push(lineItemId);
          }
          if (lineItemType) {
            log.debug({
              title: title + "line item id",
              details: lineItemType,
            });
            totalItemsType.push(lineItemType);
          }
        }

        salesOrder.setValue({
          fieldId: "custbody_so_total_lines",
          value: lineCount,
        });
        salesOrder.setValue({
          fieldId: "custbody_so_total_qty",
          value: totalQuantity,
        });
        salesOrder.setValue({
          fieldId: "custbody_so_total_amount",
          value: totalAmount,
        });
        let uniqueItems = new Set(totalItems);
        let uniqueItemsTypes = new Set(totalItemsType);

        salesOrder.setValue({
          fieldId: "custbody_dsc_unique_items",
          value: uniqueItems.size,
        });
        salesOrder.setValue({
          fieldId: "custbody_dsc_unique_items_types",
          value: uniqueItemsTypes.size,
        });

        const customerId = salesOrder.getValue({
          fieldId: "entity",
        });

        if (!customerId) return;

        const poObj = search.lookupFields({
          type: search.Type.CUSTOMER,
          id: customerId,
          columns: ["custentity_dsc_po_number"],
        });

        const poNumber = poObj?.custentity_dsc_po_number;
        const currentPo = salesOrder.getValue({
          fieldId: "otherrefnum",
        });

        if (poNumber && !currentPo) {
          salesOrder.setValue({
            fieldId: "otherrefnum",
            value: poNumber,
          });
        }
      }
    } catch (error) {
      log.error({
        title: title + "Error",
        details: error.message,
      });
    }
  }

  function afterSubmit(context) {
    const title = "afterSubmit :: ";
    try {
      if (context.type == context.UserEventType.CREATE) {
        if (runtime.executionContext == runtime.ContextType.CSV_IMPORT) return;

        const salesOrder = context.newRecord;
        const soId = salesOrder.id;

        const salesRepId = salesOrder.getValue({ fieldId: "salesrep" });
        const customerId = salesOrder.getValue({ fieldId: "entity" });

        const soData = search.lookupFields({
          type: search.Type.SALES_ORDER,
          columns: ["tranid"],
          id: soId,
        });
        const docNum = soData.tranid;

        if (!salesRepId) {
          log.debug({
            title: title + "Missing sales rep",
            details: `Couldn't find the sales rep id on Document Number: ${docNum} - Internal ID: ${soId}`,
          });
          return;
        }

        const taskRecord = record.create({
          type: record.Type.TASK,
          isDynamic: true,
        });

        taskRecord.setValue({ fieldId: "assigned", value: salesRepId });
        taskRecord.setValue({
          fieldId: "title",
          value: `Follow up on SO #${docNum}`,
        });

        if (customerId) {
          taskRecord.setValue({ fieldId: "company", value: customerId });
        }

        taskRecord.setValue({ fieldId: "transaction", value: soId });

        const taskId = taskRecord.save();
        log.debug({
          title: title + "Task Created",
          details: `Created Task ID: ${taskId} for SO #${docNum}`,
        });
        if (taskId) {
          record.submitFields({
            type: record.Type.SALES_ORDER,
            id: soId,
            values: {
              custbody_trn_processed: true,
            },
          });
        }
      }
    } catch (error) {
      log.error({
        title: title + "ERROR",
        details: error.message,
      });
    }
  }

  return {
    beforeLoad: beforeLoad,
    beforeSubmit: beforeSubmit,
    afterSubmit: afterSubmit,
  };
});

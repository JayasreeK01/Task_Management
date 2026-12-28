
sap.ui.define(["sap/ui/core/UIComponent","sap/ui/core/mvc/Controller","sap/m/Select","sap/ui/core/Item","sap/ui/model/Filter","sap/ui/model/FilterOperator","sap/ui/model/Sorter", "sap/m/Dialog",
    "sap/m/Button","sap/m/Input","sap/m/Label","sap/m/VBox","sap/m/MessageBox","sap/m/MessageToast","sap/m/DatePicker","sap/m/RadioButtonGroup",
    "sap/m/RadioButton"], function (UIComponent,Controller,Select,Item, Filter, FilterOperator, Sorter,  Dialog, Button,
    Input,Label,VBox,MessageBox,MessageToast,DatePicker,RadioButtonGroup,RadioButton) {
    "use strict";
    const TaskTable= Controller.extend("sprint.boot.lite.controller.TaskTable", {
        onSearch(oEvent) {
            const sQuery = this.byId("taskSearch").getValue();
                this.applyFiltersAndSort(sQuery);
        },
        onStatusChange() {
            this.applyFiltersAndSort();
        },
        onCategoryChange(){
            this.applyFiltersAndSort();
        },
        onSortDate() {
            this.applyFiltersAndSort();
        },
        applyFiltersAndSort(sSearchQuery) {
            const oView = this.getView();
            const sQuery = oView.byId("taskSearch").getValue();
            const sStatus = oView.byId("tStatus").getSelectedKey();
            const sCategory = oView.byId("tcategory").getSelectedKey();
            const sSort = oView.byId("sortDate").getSelectedKey();
            const aFilters = [];
            //taskid and task title
            if (sQuery && sQuery.trim()) {
                const sSearch = sQuery.trim();
                const oSearchFilter = new Filter({
                    filters: [new Filter("taskTitle",FilterOperator.Contains,sSearch),
                              new Filter("taskId", FilterOperator.Contains, sSearch) ],
                    and: false
                });
                aFilters.push(oSearchFilter);
            }
            if (sStatus !== "All") {
                aFilters.push(new Filter("taskStatus",FilterOperator.EQ,sStatus));
            }
            if (sCategory !== "All") {
                aFilters.push(new Filter("taskCategory",FilterOperator.EQ,sCategory));
            }
            const oTable = oView.byId("taskTable");
            const oBinding = oTable.getBinding("items");
            oBinding.filter(aFilters);
            let oSorter = null;
            if (sSort === "ascending") {
                oSorter = new Sorter("taskDate", false);
            } else if (sSort === "descending") {
                oSorter = new Sorter("taskDate", true);
            }
            oBinding.sort(oSorter ? [oSorter] : []);
        },
        onTaskPress(oEvent) {
        const oItem = oEvent.getSource();
        const oContext = oItem.getBindingContext("taskModel");
        const oTask = oContext.getObject();
        const oRouter = UIComponent.getRouterFor(this);
        oRouter.navTo("detail", {
           taskId: oTask.taskId
          });
        }, 
      
        onEdit(oEvent) {
        const oContext = oEvent.getSource().getBindingContext("taskModel");
        const oTask = oContext.getObject();
        const oModel = oContext.getModel();
        const sPath = oContext.getPath();
        const oTitle = new Input({ value: oTask.taskTitle });
        const oCategory = new Select({
        selectedKey: oTask.taskCategory,
        items: [
        new Item({ key: "Learning", text: "Learning" }),
        new Item({ key: "Planning", text: "Planning" }),
        new Item({ key: "Onboarding", text: "Onboarding" })
        ]
        });
        const aPriorities = ["Low", "Medium", "High"];
        const oPriority = new RadioButtonGroup({
        columns: 3,
        buttons: [
            new RadioButton({ text: "Low" }),
            new RadioButton({ text: "Medium" }),
            new RadioButton({ text: "High" })
        ],
        selectedIndex: aPriorities.indexOf(oTask.taskPriority)
        });
        const oStatus = new Select({
        selectedKey: oTask.taskStatus,
        items: [
            new Item({ key: "Open", text: "Open" }),
            new Item({ key: "Inprogress", text: "Inprogress" }),
            new Item({ key: "Completed", text: "Completed" })
        ]
        });
        const oDate = new DatePicker({
            value: oTask.taskDate,
            valueFormat: "yyyy-MM-dd",
            displayFormat: "dd-MM-yyyy"
        });
        const oForm = new VBox({
        items: [
            new Label({ text: "Task Title" }), oTitle,
            new Label({ text: "Category" }), oCategory,
            new Label({ text: "Priority" }), oPriority,
            new Label({ text: "Status" }), oStatus,
            new Label({ text: "Due Date" }), oDate
        ]
        }).addStyleClass("sapUiSmallMargin");
        const oDialog = new Dialog({
            title: "Edit Task",
            contentWidth: "30rem",
            stretchOnPhone: true,
            content: [oForm],
            beginButton: new Button({
                text: "Update",
                type: "Emphasized",
                press: () => {
                    const iSelectedIndex = oPriority.getSelectedIndex();
                    const sPriority = aPriorities[iSelectedIndex];
                    oModel.setProperty(sPath + "/taskTitle", oTitle.getValue());
                    oModel.setProperty(sPath + "/taskCategory", oCategory.getSelectedKey());
                    oModel.setProperty(sPath + "/taskPriority", sPriority);
                    oModel.setProperty(sPath + "/taskStatus", oStatus.getSelectedKey());
                    oModel.setProperty(sPath + "/taskDate", oDate.getValue());
                    // update count
                    this.getOwnerComponent().updateTaskCounts();
                    // save tasks
                    const aTasks = oModel.getProperty("/tasks");
                    localStorage.setItem("sprintTasks", JSON.stringify(aTasks));
                    MessageToast.show("Task updated successfully");
                    oDialog.close();
                }
            }),
            endButton: new Button({
                text: "Cancel",
                press: function () {
                    oDialog.close();
                }
            }),
            afterClose() {
                oDialog.destroy();
            }
        });
        oDialog.open();
        },
        onDelete(oEvent) {
            const oContext = oEvent.getSource().getBindingContext("taskModel");
            if (!oContext) {
                MessageToast.show("Task not found");
                return;
            }
            const oTask = oContext.getObject();
            const oModel = oContext.getModel();
            const sPath = oContext.getPath();
            MessageBox.confirm("Are you sure you want to delete " + oTask.taskTitle + "?", {
            title: "Confirm Delete",
            actions: [
                MessageBox.Action.DELETE,
                MessageBox.Action.CANCEL
            ],
            emphasizedAction: MessageBox.Action.DELETE,
            onClose: (sAction) =>{
                if (sAction !== MessageBox.Action.DELETE) {
                    return;
                }
                const aTasks = oModel.getProperty("/tasks") || [];
                const iIndex = Number(sPath.split("/").pop());
                if (!Number.isInteger(iIndex) || iIndex < 0 || iIndex >= aTasks.length) {
                    MessageToast.show("Task not found");
                    return;
                } 
                 const aUpdatedTasks = aTasks.filter(
                    (oItem, i) => i !== iIndex
                );
                // update task model
                oModel.setProperty("/tasks", aUpdatedTasks);
                // update dashboard
                this.getOwnerComponent().updateTaskCounts();
                localStorage.setItem("sprintTasks",JSON.stringify(aUpdatedTasks));
                MessageToast.show("Task deleted successfully");
            }
        });
        }
    });
    return TaskTable;
});
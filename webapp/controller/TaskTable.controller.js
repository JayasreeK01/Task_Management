
sap.ui.define(["sap/ui/core/UIComponent","sap/ui/core/mvc/Controller","sap/ui/model/Filter","sap/ui/model/FilterOperator","sap/ui/model/Sorter", "sap/m/Dialog",
    "sap/m/Button","sap/m/Input","sap/m/Label","sap/m/VBox","sap/m/MessageBox","sap/m/MessageToast","sap/m/DatePicker"], function (UIComponent,Controller, Filter, FilterOperator, Sorter,  Dialog, Button,
    Input,Label,VBox,MessageBox,MessageToast,DatePicker) {
    "use strict";
    const TaskTable= Controller.extend("sprint.boot.lite.controller.TaskTable", {
        onSearch(oEvent) {
            const sQuery = oEvent.getParameter("newValue") ?? oEvent.getParameter("query") ?? this.byId("taskSearch").getValue();
                this.applyFiltersAndSort(sQuery);
        },
        // Filter by Status
        onStatusChange() {
            this.applyFiltersAndSort();
        },
        // Filter by Category
        onCategoryChange(){
            this.applyFiltersAndSort();
        },
        // Sort by Due Date
        onSortDate() {
            this.applyFiltersAndSort();
        },
        // Apply all filters and sorting together
        applyFiltersAndSort(sSearchQuery) {
            const oView = this.getView();
            const sQuery = sSearchQuery !== undefined ? sSearchQuery : oView.byId("taskSearch").getValue();
            const sStatus = oView.byId("tStatus").getSelectedKey();
            const sCategory = oView.byId("tcategory").getSelectedKey();
            const sSort = oView.byId("sortDate").getSelectedKey();
            const aFilters = [];
            // Search filter: Task ID OR Task Title
            if (sQuery && sQuery.trim()) {
                const sSearch = sQuery.trim();
                const oSearchFilter = new Filter({
                    filters: [new Filter("taskTitle",FilterOperator.Contains,sSearch)],
                    and: false
                });
                aFilters.push(oSearchFilter);
            }
            // Status filter
            if (sStatus !== "all") {
                aFilters.push(new Filter("taskStatus",FilterOperator.EQ,sStatus));
            }
            // Category filter
            if (sCategory !== "all") {
                aFilters.push(new Filter("taskCategory",FilterOperator.EQ,sCategory));
            }
            // Get table binding
            const oTable = oView.byId("taskTable");
            const oBinding = oTable.getBinding("items");
            // Apply filters
            oBinding.filter(aFilters);
            // Apply sorting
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
        const oCategory = new Input({ value: oTask.taskCategory });
        const oPriority = new Input({ value: oTask.taskPriority });
        const oStatus = new Input({ value: oTask.taskStatus });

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
                oModel.setProperty(sPath + "/taskTitle", oTitle.getValue());
                oModel.setProperty(sPath + "/taskCategory", oCategory.getValue());
                oModel.setProperty(sPath + "/taskPriority", oPriority.getValue());
                oModel.setProperty(sPath + "/taskStatus", oStatus.getValue());
                oModel.setProperty(sPath + "/taskDate", oDate.getValue());

                // Update task counts
                this.getOwnerComponent().updateTaskCounts();

                // Save updated tasks in localStorage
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

    MessageBox.confirm("Are you sure you want to delete " + oTask.taskTitle + "?", {
        title: "Confirm Delete",
        actions: [
            MessageBox.Action.DELETE,
            MessageBox.Action.CANCEL
        ],
        emphasizedAction: MessageBox.Action.DELETE,

        onClose(sAction) {
            if (sAction === MessageBox.Action.DELETE) {

                const aTasks = oModel.getProperty("/tasks");
                const iIndex = aTasks.indexOf(oTask);

                if (iIndex !== -1) {
                    aTasks.splice(iIndex, 1);

                    oModel.setProperty("/tasks", aTasks);

                    // Update all task counts
                    const oComponent = this.getOwnerComponent();
                    oComponent.updateTaskCounts();

                    // Update local storage
                    localStorage.setItem("sprintTasks", JSON.stringify(aTasks));

                    MessageToast.show("Task deleted successfully");
                } else {
                    MessageToast.show("Task not found");
                }
            }
        }
    });
}
    });
    return TaskTable;
});
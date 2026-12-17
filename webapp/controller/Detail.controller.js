
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent"
], function (Controller, UIComponent) {
    "use strict";

    return Controller.extend("sprint.boot.lite.controller.Detail", {

        onInit() {
            const oRouter = UIComponent.getRouterFor(this);

            oRouter.getRoute("detail").attachPatternMatched(this.onObjectMatched, this);
        },

        onObjectMatched(oEvent) {

            const sTaskId = oEvent.getParameter("arguments").taskId;

            const oModel = this.getOwnerComponent().getModel("taskModel");

            const aTasks = oModel.getProperty("/tasks");

            const iIndex = aTasks.findIndex(function (oTask) {
                return String(oTask.taskId) === String(sTaskId);
            });

            if (iIndex !== -1) {
                this.getView().bindElement({
                    path: "/tasks/" + iIndex,
                    model: "taskModel"
                });
            }
        },

        onNavBack() {
            var oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("overview");
        },
    });
});

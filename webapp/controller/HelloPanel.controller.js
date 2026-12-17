sap.ui.define(["sap/ui/core/mvc/Controller", "sap/m/MessageToast"], function (Controller, MessageToast) {
	"use strict";

	const HelloPanel = Controller.extend("sprint.boot.lite.controller.HelloPanel", {
        async onCreateTask() {
			this.dialog ??= await this.loadFragment({
				name: "sprint.boot.lite.view.CreateTask"
			});
			this.dialog.open();
		},
        onSaveTask(){
            
            const id=this.getView().byId("taskId").getValue();
            const title=this.getView().byId("taskTitle").getValue();
            const category=this.getView().byId("taskCategory").getSelectedKey();
            const iPriority=this.getView().byId("taskPriority").getSelectedIndex();
            const status=this.getView().byId("taskStatus").getSelectedKey();
            const date=this.getView().byId("taskDate").getValue();

            const priority = ["Low", "Medium", "High"][iPriority];
            if(!id.trim()||!title.trim()||!date)
            {
                MessageToast.show("Please fill all details.....");
                return;
            }
            const oTask = {
            taskId: id,
            taskTitle: title,
            taskCategory: category,
            taskPriority: priority,
            taskStatus: status,
            taskDate: date
            };
            const oModel = this.getOwnerComponent().getModel("taskModel");
            if (!oModel) {
                MessageToast.show("Task model not found!");
                return;
            }

            const aTasks = oModel.getProperty("/tasks") || [];

            // Check duplicate ID
            if (aTasks.some(task => task.taskId === id)) {
                MessageToast.show("Task ID already exists");
                return;
            }

            // Add task
            const aUpdatedTasks = [...aTasks, oTask];
            
            try {
            // Save tasks permanently in browser Local Storage
            window.localStorage.setItem(
            "sprintTasks",
            JSON.stringify(aUpdatedTasks)
            );
            // Update shared JSONModel
            oModel.setProperty("/tasks", aUpdatedTasks);
            } catch (error) {
            console.error("Unable to save tasks:", error);
            MessageToast.show("Unable to save task!");
            return;
             }
            this.getView().byId("taskId").setValue("");
            this.getView().byId("taskTitle").setValue("");
            this.getView().byId("taskCategory").setSelectedKey("Onboarding");
            this.getView().byId("taskPriority").setSelectedIndex(1);
            this.getView().byId("taskStatus").setSelectedKey("open");
            this.getView().byId("taskDate").setValue("");
            MessageToast.show("Task successfully created!");

            this.dialog.close();
            },
        onClose(){
            this.dialog.close();
        }
	});
	;
	return HelloPanel;
});

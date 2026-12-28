// webapp/Component.js
sap.ui.define(["sap/ui/core/UIComponent","sap/ui/model/json/JSONModel"], function (UIComponent, JSONModel) {
    "use strict";
    const Component = UIComponent.extend("sprint.boot.lite.Component", {
        metadata: {
            interfaces: ["sap.ui.core.IAsyncContentCreation"],
            manifest: "json"
        },
       updateTaskCounts()
	    {
        const oModel = this.getModel("taskModel");
        if (!oModel) {
        return;
        }
        const aTasks = oModel.getProperty("/tasks") || [];
        const openCount = aTasks.filter(task => task.taskStatus === "Open").length;
        const pendingCount = aTasks.filter(task => task.taskStatus === "Inprogress").length;
        const completedCount = aTasks.filter(task => task.taskStatus === "Completed").length;
        const totalCount=aTasks.length;
        oModel.setProperty("/openCount", openCount);
        oModel.setProperty("/pendingCount", pendingCount);
        oModel.setProperty("/completedCount", completedCount);
        oModel.setProperty("/totalCount", totalCount);
	    },
        init() 
		{
            UIComponent.prototype.init.apply(this, arguments);
            let aSavedTasks = [];
            try {
                const sSavedData = window.localStorage.getItem("sprintTasks");
                if (sSavedData) {
                    const parsedData = JSON.parse(sSavedData);
                    if (Array.isArray(parsedData)) {
                        aSavedTasks = parsedData;
                    }
                }
            } catch (error) {
                console.error("Unable to load saved tasks:", error);
            }
            // Create shared task model
            const taskModel = new JSONModel({
<<<<<<< HEAD
               tasks: aSavedTasks,
               openCount: aSavedTasks.filter(
                          task => task.taskStatus === "open"
                          ).length,
               pendingCount: aSavedTasks.filter(
                            task => task.taskStatus === "Inprogress"
                            ).length,
               completedCount: aSavedTasks.filter(
                            task => task.taskStatus === "completed"
                            ).length
               });
=======
                tasks: aSavedTasks,
                openCount: aSavedTasks.filter(
                    task => task.taskStatus === "Open"
                ).length,
                pendingCount: aSavedTasks.filter(
                    task => task.taskStatus === "Inprogress"
                ).length,
                completedCount: aSavedTasks.filter(
                    task => task.taskStatus === "Completed"
                ).length,
                totalCount: aSavedTasks.length
            });
>>>>>>> a34566b (Updated code)
            
            this.setModel(taskModel, "taskModel");
			this.getRouter().initialize();
        }
    });

    return Component;
});

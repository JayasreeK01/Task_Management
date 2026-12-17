
sap.ui.define([
    "sap/ui/model/json/JSONModel"
], function (JSONModel) {
    "use strict";

    return {
        createTaskModel: function () {
            const oData = {
                tasks: []
            };

            return new JSONModel(oData);
        }
    };
});

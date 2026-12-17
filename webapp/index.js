// webapp/index.js
sap.ui.define(["sap/ui/core/ComponentContainer"], function (ComponentContainer) {
  "use strict";

  new ComponentContainer({
	id: "container",
	name: "sprint.boot.lite",
	settings: {
	  id: "sprintboot"
	},
	autoPrefixId: true,
	async: true
  }).placeAt("content");
});

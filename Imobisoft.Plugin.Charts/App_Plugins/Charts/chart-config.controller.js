(function () {
    "use strict";

    function ChartConfigController($scope) {
        var vm = this;

        // Ensure predictable shape
        if (!angular.isObject($scope.model.value)) {
            $scope.model.value = {
                type: "bar",
                title: "",
                labels: [],
                datasets: [],
                options: { legend: true, grid: true }
            };
        }
        $scope.model.value.datasets = $scope.model.value.datasets || [];

        // ----- Labels <-> string -----
        vm.labelsString = ($scope.model.value.labels || []).join(", ");
        $scope.$watch("vm.labelsString", function (n) {
            if (angular.isString(n)) {
                $scope.model.value.labels = n.split(",").map(s => s.trim()).filter(Boolean);
            }
        });

        // ----- Dataset helpers -----
        vm.addDataset = function () {
            var ds = {
                label: "",
                data: [],                // <-- Chart.js key
                backgroundColor: "#3b82f6"
            };
            ds.__values = "";          // friendly input string
            $scope.model.value.datasets.push(ds);
        };

        vm.removeDataset = function (i) {
            $scope.model.value.datasets.splice(i, 1);
        };

        // Display helper: [10,20] -> "10, 20"
        vm.valuesString = function (ds) {
            var arr = Array.isArray(ds.data) ? ds.data : []; // <-- use data
            return arr.join(", ");
        };

        // Parse "10, 20" -> [10,20] and save to ds.data
        vm.setValuesString = function (ds, str) {
            var nums = (str || "")
                .split(",")
                .map(s => s.trim())
                .filter(Boolean)
                .map(Number)
                .filter(n => isFinite(n));
            ds.data = nums; // <-- Chart.js expects 'data'
        };

        // Initialize existing datasets (migrate if old shape)
        ($scope.model.value.datasets || []).forEach(function (ds) {
            if (Array.isArray(ds.values) && (!ds.data || !ds.data.length)) {
                ds.data = ds.values.slice(); // migrate old 'values' -> 'data'
            }
            if (ds.color && !ds.backgroundColor) {
                ds.backgroundColor = ds.color; // migrate old 'color' -> 'backgroundColor'
            }
            ds.__values = vm.valuesString(ds);
            vm.setValuesString(ds, ds.__values);
        });
    }

    angular.module("umbraco").controller("Charts.ChartConfigController", ChartConfigController);
})();

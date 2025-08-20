"use strict";
function processRule(rule) {
    let condition = "";
    const field1 = rule.field_1;
    const operator1 = rule.operators_1.find((op) => op.value === rule.selectedOperator_1).value;
    const value1 = Array.isArray(rule.value_1)
        ? `(${rule.value_1.map((v) => `"${v}"`).join(", ")})`
        : `"${rule.value_1}"`;
    condition += `${field1} ${operator1} ${value1}`;
    if (rule.field_2) {
        const field2 = rule.field_2;
        const operator2 = rule.operators_2.find((op) => op.value === rule.selectedOperator_2).value;
        const value2 = Array.isArray(rule.value_2)
            ? `(${rule.value_2.map((v) => `"${v}"`).join(", ")})`
            : `"${rule.value_2}"`;
        condition += ` ${`AND`} ${field2} ${operator2} ${value2}`;
    }
    return `(${condition})`;
}
function processGroup(group, groupCombinators) {
    const conditions = group.rules.map((rule) => {
        if (rule.type === "rule") {
            return processRule(rule);
        }
        else if (rule.type === "group" && rule.rules) {
            return processGroup(rule, groupCombinators);
        }
        return "";
    });
    const groupCombinator = group.combinator || groupCombinators.pop();
    return `(${conditions.join(` ${groupCombinator} `)})`;
}
function processJsonToSql(requestBody) {
    const groupCombinators = requestBody.rules
        .map((rule) => rule.combinator)
        .filter((combinator) => combinator);
    const conditions = requestBody.rules.map((rule) => {
        if (rule.type === "rule") {
            return processRule(rule);
        }
        else if (rule.type === "group" && rule.rules) {
            return processGroup(rule, [...groupCombinators]);
        }
        return "";
    });
    let combinedConditions = conditions[0] || ""; // Initialize with the first condition
    // Combine conditions using groupCombinators array
    for (let i = 1; i < conditions.length; i++) {
        const groupCombinator = groupCombinators[i - 1] || requestBody.combinator;
        combinedConditions += ` ${groupCombinator} ${conditions[i]}`;
    }
    // Add date range conditions
    const dateRangeCondition = requestBody.dateRange && requestBody.dateRange.length === 2
        ? `sale_date >= "${requestBody.dateRange[0]}" AND sale_date <= "${requestBody.dateRange[1]}"`
        : "";
    // Combine all conditions
    const finalCondition = dateRangeCondition
        ? `(${combinedConditions}) AND ${dateRangeCondition}`
        : `(${combinedConditions})`;
    // Construct the final SQL query
    return `SELECT * FROM new_salesdata_table_2 WHERE ${finalCondition};`;
}
// Example usage
const requestBody = {
    id: "root",
    combinator: "if",
    type: "group",
    dateRange: [""],
    rules: [
        {
            id: 1,
            uuid: "132bbc34-3bb0-4173-841c-7f6ed88fcdf1",
            type: "rule",
            field_1: "product_id",
            operators_1: [
                {
                    label: "is",
                    value: "in",
                },
            ],
            selectedOperator_1: "in",
            value_1: ["40", "85", "93"],
            field_2: "total_sale_qty",
            operators_2: [
                {
                    label: "Equal",
                    value: "=",
                },
                {
                    label: "Greater than",
                    value: ">",
                },
                {
                    label: "Less than",
                    value: "<",
                },
            ],
            selectedOperator_2: "=",
            value_2: "1",
            combinator: "",
        },
        {
            id: 2,
            uuid: "9acff01b-ed49-4a99-b668-cb06780f3b94",
            type: "rule",
            field_1: "total_sale_qty",
            operators_1: [
                {
                    label: "Equal",
                    value: "=",
                },
                {
                    label: "Greater than",
                    value: ">",
                },
                {
                    label: "Less than",
                    value: "<",
                },
            ],
            selectedOperator_1: ">",
            value_1: "10",
            field_2: "brand_id",
            operators_2: [
                {
                    label: "is",
                    value: "in",
                },
            ],
            selectedOperator_2: "in",
            value_2: ["5075"],
            combinator: "OR",
        },
        {
            id: 3,
            uuid: "3a5fd1f0-a899-49aa-ba92-103ef5e27faf",
            type: "rule",
            field_1: "brand_id",
            operators_1: [
                {
                    label: "is",
                    value: "in",
                },
            ],
            selectedOperator_1: "in",
            value_1: ["5075"],
            field_2: "total_sale_qty",
            operators_2: [
                {
                    label: "Equal",
                    value: "=",
                },
                {
                    label: "Greater than",
                    value: ">",
                },
                {
                    label: "Less than",
                    value: "<",
                },
            ],
            selectedOperator_2: "=",
            value_2: "6",
            combinator: "OR",
        },
        {
            id: 4,
            uuid: "3a5fd1f0-a899-49aa-ba92-103ef5e27batf",
            type: "rule",
            field_1: "brand_id",
            operators_1: [
                {
                    label: "is",
                    value: "in",
                },
            ],
            selectedOperator_1: "in",
            value_1: ["5075"],
            field_2: "total_sale_qty",
            operators_2: [
                {
                    label: "Equal",
                    value: "=",
                },
                {
                    label: "Greater than",
                    value: ">",
                },
                {
                    label: "Less than",
                    value: "<",
                },
            ],
            selectedOperator_2: "=",
            value_2: "10",
            combinator: "OR",
        },
    ],
};
const sqlQueries = processJsonToSql(requestBody);
console.log(sqlQueries);

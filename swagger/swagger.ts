import swaggerJSDoc, { type Options } from "swagger-jsdoc";
import { writeFileSync  } from "node:fs";

const options : Options = {
    swaggerDefinition:{
        openapi: '3.0.0',
        info: {
            title: 'SwitchOpen API',
            version:'1.0.0',
        },
    },
    apis: ['./src/**/*.ts']
};

const swaggerSpecification = swaggerJSDoc(options);
writeFileSync("./swagger/spec.json", JSON.stringify(swaggerSpecification));
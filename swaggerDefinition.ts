import swaggerJSDoc, { type Options } from "swagger-jsdoc";

const options : Options = {
    swaggerDefinition:{
        openapi: '3.0.0',
        info: {
            title: 'SwitchOpen API',
            version:'1.0.0',
        },
    },
    apis: ['./src/routes/*.ts']
}

const swaggerSpecification = swaggerJSDoc(options)
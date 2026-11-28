
import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "ImageGram API",
            version: "1.0.0",
            description: "API documentation for the ImageGram social media backend"
        },

        servers: [
            {
                url: "http://localhost:3000",
                description: "Local development server"
            }
        ]
    },

    apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;

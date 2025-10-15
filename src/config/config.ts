import dotenv from 'dotenv';

if(process.env.NODE_ENV=='local'){
  dotenv.config({ debug: true,override:true})  
}

export default {
  MICROSERVICE_NO: process.env.MICROSERVICE_NO,
  API_VERSION_PREFIX_V1:process.env.API_VERSION_PREFIX_V1,
  PORT: process.env.PORT || 4001,
  LOG_LEVEL: process.env.LOG_LEVEL,
  MONGO_DB_URL: process.env.MONGO_DB_URL,
  AI_BASE_URL: process.env.AI_BASE_URL,
};

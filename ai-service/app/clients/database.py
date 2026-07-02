import logging

logger = logging.getLogger("vms-ai-service.database")

def initialize_database():
    logger.info("MongoDB connection disabled. Using stateless AI operations.")

from sqlalchemy.orm import Session
from app.models.job_description import JobDescriptionModel

class JobDescriptionRepository:
    @staticmethod
    def create(db: Session, model_obj: JobDescriptionModel) -> JobDescriptionModel:
        db.add(model_obj)
        db.commit()
        db.refresh(model_obj)
        return model_obj

    @staticmethod
    def get_by_id(db: Session, jd_id: int) -> JobDescriptionModel | None:
        return db.query(JobDescriptionModel).filter(JobDescriptionModel.id == jd_id).first()

job_description_repository = JobDescriptionRepository()

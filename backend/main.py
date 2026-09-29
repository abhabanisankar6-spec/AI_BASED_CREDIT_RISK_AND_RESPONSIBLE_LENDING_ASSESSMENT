import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .ml import preprocessing
sys.modules["preprocessing"] = preprocessing
from .database import engine, Base, SessionLocal
from .models import Officer
from .routes.auth import router as auth_router, ensure_demo_officers
from .routes.applications import router as applications_router
from .routes.verification import router as verification_router
from .routes.ml_routes import router as ml_router
from .routes.reports import router as reports_router
from .routes.customers import router as customers_router

# Initialize database schema
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Finexa AI API",
    description="Internal AI-Assisted Credit Risk & Responsible Lending Assessment Platform",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def ensure_db_schema_migrated():
    Base.metadata.create_all(bind=engine)
    try:
        with engine.connect() as conn:
            # Check and add columns to applications if missing
            res = conn.exec_driver_sql("PRAGMA table_info(applications)").fetchall()
            app_cols = [r[1] for r in res]
            if "account_number" not in app_cols:
                conn.exec_driver_sql("ALTER TABLE applications ADD COLUMN account_number VARCHAR(50)")
            if "ifsc_code" not in app_cols:
                conn.exec_driver_sql("ALTER TABLE applications ADD COLUMN ifsc_code VARCHAR(20)")
            
            # Check and add columns to assessments if missing
            res = conn.exec_driver_sql("PRAGMA table_info(assessments)").fetchall()
            ass_cols = [r[1] for r in res]
            if "future_risk_overview_json" not in ass_cols:
                conn.exec_driver_sql("ALTER TABLE assessments ADD COLUMN future_risk_overview_json TEXT DEFAULT '{}'")
            if "ai_recommended_amount" not in ass_cols:
                conn.exec_driver_sql("ALTER TABLE assessments ADD COLUMN ai_recommended_amount FLOAT DEFAULT 0.0")
            if "ai_recommendation_rationale" not in ass_cols:
                conn.exec_driver_sql("ALTER TABLE assessments ADD COLUMN ai_recommendation_rationale TEXT DEFAULT ''")
            if "officer_approved_amount" not in ass_cols:
                conn.exec_driver_sql("ALTER TABLE assessments ADD COLUMN officer_approved_amount FLOAT DEFAULT 0.0")
            conn.commit()
    except Exception as e:
        print("Schema migration note:", e)

# Seed demo data on startup
@app.on_event("startup")
def on_startup():
    ensure_db_schema_migrated()
    db = SessionLocal()
    try:
        ensure_demo_officers(db)
        print("Database initialized and demo officer ready.")
    finally:
        db.close()

# Include routers
app.include_router(auth_router)
app.include_router(customers_router)
app.include_router(applications_router)
app.include_router(verification_router)
app.include_router(ml_router)
app.include_router(reports_router)

@app.get("/")
def root():
    return {
        "platform": "Finexa AI",
        "description": "Internal AI-Assisted Credit Risk & Responsible Lending Assessment Platform",
        "status": "Operational",
        "version": "1.0.0"
    }

@app.get("/health")
def health():
    return {"status": "healthy", "service": "finexa-backend"}

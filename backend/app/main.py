from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.predictions import router as predictions_router
from .api.analytics import router as analytics_router
from .api.schools import router as schools_router
from .api.districts import router as districts_router

app = FastAPI(title='ShikshaPulse API', version='1.0.0')

# Add CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(predictions_router)
app.include_router(analytics_router)
app.include_router(schools_router)
app.include_router(districts_router)


@app.get('/')
def read_root():
    return {'message': 'ShikshaPulse backend is running.'}


@app.get('/health')
def health_check():
    return {'status': 'ok'}

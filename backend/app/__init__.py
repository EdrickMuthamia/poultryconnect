from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object('config.Config')

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    CORS(app, resources={r'/api/*': {'origins': app.config['FRONTEND_URL']}},
         supports_credentials=True)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.farms import farms_bp
    from app.routes.batches import batches_bp
    from app.routes.health import health_bp
    from app.routes.finances import finances_bp
    from app.routes.listings import listings_bp
    from app.routes.dashboard import dashboard_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(farms_bp, url_prefix='/api/farms')
    app.register_blueprint(batches_bp, url_prefix='/api/batches')
    app.register_blueprint(health_bp, url_prefix='/api/health')
    app.register_blueprint(finances_bp, url_prefix='/api/finances')
    app.register_blueprint(listings_bp, url_prefix='/api/listings')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

    @app.route('/api/health-check')
    def health_check():
        return {'status': 'ok', 'message': 'PoultryConnect API is running'}

    return app

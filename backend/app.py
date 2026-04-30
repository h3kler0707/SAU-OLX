from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import models, schemas
from database import engine, get_db
from fastapi.middleware.cors import CORSMiddleware
models.Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ---------------- USER ENDPOINTS ---------------- #

@app.post("/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=user.password   # ⚠️ hash later
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()


# ---------------- CATEGORY ENDPOINTS ---------------- #

@app.post("/categories", response_model=schemas.CategoryResponse)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    
    new_category = models.Category(
        category_name=category.category_name
    )

    db.add(new_category)
    db.commit()
    db.refresh(new_category)

    return new_category


@app.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

@app.get("/listings")
def get_listings(db: Session = Depends(get_db)):
    listings = db.query(models.Listing).join(models.User).all()

    result = []
    for l in listings:
        result.append({
            "listing_id": l.listing_id,
            "title": l.title,
            "description": l.description,
            "price": float(l.price),
            "image_url": l.image_url,
            "user_email": l.user.email   # 🔥 IMPORTANT
        })

    return result

@app.post("/listings")
def create_listing(listing: schemas.ListingCreate, db: Session = Depends(get_db)):
    new_listing = models.Listing(**listing.dict(), user_id=2)  # temp user_id

    db.add(new_listing)
    db.commit()
    db.refresh(new_listing)

    return new_listing

@app.get("/my-listings/{user_id}")
def get_my_listings(user_id: int, db: Session = Depends(get_db)):
    return db.query(models.Listing).filter(models.Listing.user_id == user_id).all()

@app.delete("/listings/{listing_id}")
def delete_listing(listing_id: int, db: Session = Depends(get_db)):
    
    listing = db.query(models.Listing).filter(models.Listing.listing_id == listing_id).first()

    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    db.delete(listing)
    db.commit()

    return {"message": "Listing removed"}
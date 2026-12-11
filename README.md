# EstateHub — Front-end Real Estate Marketplace

A responsive, premium dark (black & gold) real-estate marketplace prototype built with HTML, CSS and vanilla JavaScript.

## Run locally
1. Extract the ZIP.
2. Open the `EstateHub` folder in VS Code.
3. Recommended: install the Live Server extension.
4. Right-click `index.html` → **Open with Live Server**.

You can also open `index.html` directly, but Live Server gives a more reliable development experience.

## Included features
- Homepage with featured listings and location discovery.
- Property browsing, search, sorting and filters.
- Property detail pages.
- Local demo registration and sign-in.
- Buyer profile, favorites and property comparison.
- Seller dashboard with create, edit, and delete property actions.
- Admin review workflow: approve, reject with a note, and delete listings.
- Only approved (Available) listings appear in public search and featured sections.
- Editing a published listing sends it back to Pending review.
- Contact form and property inquiries.
- Seller inbox with new-inquiry notifications and direct replies.
- Buyer message center to track sent enquiries and read seller replies.
- Responsive layouts for desktop, tablet and mobile.

## Important: front-end-only demo
This project intentionally has **no backend**. Demo data and actions use browser `localStorage`.
- Data is stored only in the current browser/device.
- Clearing browser data can erase saved demo content.
- Accounts and passwords are not secure; never use a real password.
- Front-end role checks are not real authorization.
- Multiple users/devices do not share data.
- Property images use external Unsplash URLs and Google Fonts require internet access.

For a real production marketplace, a secure backend, database, authentication, file storage and server-side authorization would be required. Those are intentionally outside this version.

## Demo roles
- **Admin:** sign in with `admin@estatehub.com` / `admin123` to open the admin dashboard.
- **Buyer:** create an account and choose “Find a property”.
- **Seller:** create an account and choose “List my properties”.

The navigation changes according to the signed-in role, and demo route checks redirect users away from pages outside their role. Sellers can manage only listings associated with their email in this browser. Admins can review every listing. These checks run in the browser only; they are not real security or server-side authorization.


## Property photo gallery
- Sellers can upload up to five JPG, PNG, or WebP photos from the add/edit property form.
- Images are resized in the browser and saved as compressed JPEG data URLs in LocalStorage.
- The first image is used as the cover photo; the property details page shows clickable gallery thumbnails.
- This is a frontend demo: photos are stored only in the current browser and device. Browser storage limits apply.


## Advanced search and maps
- Property search supports keyword, city, country, purpose, type, price range, bedrooms, and sorting.
- The listings page includes an interactive Leaflet map using OpenStreetMap tiles; map markers update with the active filters.
- Demo listings include sample coordinates. Sellers may optionally enter latitude and longitude when creating or editing a listing.
- Property details show a map marker when coordinates exist; otherwise they provide an OpenStreetMap area-search link.
- Leaflet and map tiles require an internet connection. OpenStreetMap attribution is displayed.

- Sellers can use the optional “Find coordinates from city & country” action to look up a map pin through OpenStreetMap Nominatim; this requires an internet connection.


## Messaging and notifications
- A buyer can send an enquiry from a property details page. The enquiry is linked to the listing owner email.
- Sellers see enquiries for their own listings in the Seller Dashboard, can mark them as read by opening the dashboard, and can reply directly.
- Buyers can open **My Account → Messages** (or Profile → Messages) to review their enquiries and seller replies. Unread replies are indicated in the account menu.
- Messaging is stored in LocalStorage in this browser only. It does not sync between different devices or browsers; a real multi-user messaging system requires a backend and database.

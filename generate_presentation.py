from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

# Create presentation
prs = Presentation()
prs.slide_width = Inches(10)
prs.slide_height = Inches(7.5)

def add_title_slide(prs, title, subtitle):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(0, 102, 204)
    
    # Title
    left = Inches(0.5)
    top = Inches(2.5)
    width = Inches(9)
    height = Inches(1)
    title_box = slide.shapes.add_textbox(left, top, width, height)
    title_frame = title_box.text_frame
    title_frame.word_wrap = True
    p = title_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(54)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER
    
    # Subtitle
    left = Inches(0.5)
    top = Inches(4)
    width = Inches(9)
    height = Inches(1)
    subtitle_box = slide.shapes.add_textbox(left, top, width, height)
    subtitle_frame = subtitle_box.text_frame
    subtitle_frame.word_wrap = True
    p = subtitle_frame.paragraphs[0]
    p.text = subtitle
    p.font.size = Pt(28)
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER

def add_content_slide(prs, title, content_list):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Title
    left = Inches(0.5)
    top = Inches(0.3)
    width = Inches(9)
    height = Inches(0.8)
    title_box = slide.shapes.add_textbox(left, top, width, height)
    title_frame = title_box.text_frame
    p = title_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(40)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 102, 204)
    
    # Content
    left = Inches(0.7)
    top = Inches(1.3)
    width = Inches(8.6)
    height = Inches(5.7)
    content_box = slide.shapes.add_textbox(left, top, width, height)
    content_frame = content_box.text_frame
    content_frame.word_wrap = True
    
    for i, item in enumerate(content_list):
        if i > 0:
            content_frame.add_paragraph()
        p = content_frame.paragraphs[i]
        p.text = item
        p.font.size = Pt(18)
        p.font.color.rgb = RGBColor(0, 0, 0)
        p.level = 0
        p.space_before = Pt(6)

# Title Slide
add_title_slide(prs, "Hospital Management System", "Technical Implementation for 12 Key Features")

# Question 1: Install Node.js
add_content_slide(prs, "1. Install Node.js", [
    "✓ Purpose: Required for frontend development and running Express servers",
    "",
    "✓ Installation Status: Recommended for frontend enhancement",
    "",
    "✓ Usage in HMS Project:",
    "  • Run frontend development server with npm",
    "  • Manage JavaScript dependencies and packages",
    "  • Enable local testing and development"
])

# Question 2: Create Web Servers
add_content_slide(prs, "2. Create Web Servers", [
    "✓ Backend Server: Python Flask (app.py)",
    "  • Handles API routes and business logic",
    "  • Manages database connections",
    "",
    "✓ Frontend Server: Static HTML/CSS/JS files",
    "  • Serves admin.html, reception.html, login.html",
    "  • Processes user interactions",
    "",
    "✓ Combined Architecture: Full-stack web application"
])

# Question 3: NPM Command - Install Dependencies
add_content_slide(prs, "3. Using NPM to Install Dependencies", [
    "✓ Current Setup: Python backend with pip (requirements.txt)",
    "",
    "✓ Frontend Enhancements Could Include:",
    "  • npm install express (for routing)",
    "  • npm install jquery",
    "  • npm install bootstrap (CSS framework)",
    "",
    "✓ Command: npm install from package.json",
    "✓ Manages all project dependencies efficiently"
])

# Question 4: Express Framework Routing
add_content_slide(prs, "4. Express Framework - Routing & Forms", [
    "✓ Current Implementation: Flask backend (Python)",
    "",
    "✓ Equivalent in Our Project:",
    "  • app.py handles routes: /login, /admin, /reception",
    "  • Retrieves form data from HTML forms",
    "  • Processes and validates user input",
    "",
    "✓ Express Alternative for Frontend:",
    "  • Can add Node.js + Express layer",
    "  • Better for real-time operations"
])

# Question 5: Social Networks Authentication
add_content_slide(prs, "5. Social Network Authentication", [
    "✓ Current Status: Basic login system implemented",
    "",
    "✓ Potential Implementations:",
    "  • Google OAuth 2.0 integration",
    "  • Facebook Login API",
    "  • LinkedIn authentication for staff",
    "",
    "✓ Benefits for HMS:",
    "  • Secure employee/admin authentication",
    "  • SSO (Single Sign-On) capability",
    "  • Enhanced account security"
])

# Question 6: AngularJS Navigation Menu
add_content_slide(prs, "6. AngularJS Navigation Menu", [
    "✓ Current Implementation: Vanilla JavaScript (admin.js, reception.js)",
    "",
    "✓ Alternative: Can Migrate to AngularJS",
    "  • Highlights the selected/active menu entry",
    "  • Dynamic navigation based on user role",
    "  • Two-way data binding for UI updates",
    "",
    "✓ Structure: Admin panel & Reception menus",
    "✓ Improves UX and maintains state"
])

# Question 7: AngularJS Order/Entry Management
add_content_slide(prs, "7. AngularJS Applications - Search & Grid", [
    "✓ Current Use Case: Patient management in HMS",
    "",
    "✓ Features to Implement:",
    "  • Search box for finding patients",
    "  • Switchable grid/list view layouts",
    "  • Filtering by department/status",
    "  • Sorting by name, date, or priority",
    "",
    "✓ Benefits: Better data management and navigation"
])

# Question 8: jQuery - Manipulate Web Pages
add_content_slide(prs, "8. jQuery - Manipulate Web Pages", [
    "✓ Current State: Vanilla JavaScript used",
    "",
    "✓ Could Add jQuery for:",
    "  • DOM element manipulation",
    "  • Dynamic content injection",
    "  • Form validation and manipulation",
    "  • AJAX requests to backend",
    "",
    "✓ Example: Update patient list without page reload"
])

# Question 9: jQuery - Event Handling
add_content_slide(prs, "9. jQuery - Attach Events to Elements", [
    "✓ Current: Vanilla JS event listeners (onclick, etc.)",
    "",
    "✓ jQuery Alternative for HMS:",
    "  • Click events on patient records",
    "  • Submit events on forms",
    "  • Hover effects on menu items",
    "  • Change events on dropdowns",
    "",
    "✓ More concise syntax and cross-browser support"
])

# Question 10: jQuery - Effects
add_content_slide(prs, "10. jQuery - Visual Effects", [
    "✓ Current Status: Basic styling with CSS (styles.css)",
    "",
    "✓ jQuery Effects to Enhance:",
    "  • Fade in/out notifications",
    "  • Slide animations for menus",
    "  • Animation of patient record cards",
    "  • Loading spinners and transitions",
    "",
    "✓ Improves user experience and visual feedback"
])

# Question 11: MongoDB Database
add_content_slide(prs, "11. Install MongoDB - Database", [
    "✓ Current Database: SQL (schema.sql)",
    "",
    "✓ Why Keep SQL for HMS:",
    "  • Structured patient records with strict schema",
    "  • Relational data (doctors, departments, patients)",
    "  • ACID compliance for medical records",
    "",
    "✓ MongoDB Could Be Added For:",
    "  • Logs and audit trails (flexible schema)",
    "  • Notifications and alerts"
])

# Question 12: Full Stack JavaScript Application
add_content_slide(prs, "12. Create Web Application - Full Stack JS", [
    "✓ Current Architecture: Mixed Stack",
    "  • Frontend: JavaScript/HTML/CSS",
    "  • Backend: Python Flask",
    "",
    "✓ Can Convert to Full Stack JavaScript:",
    "  • Node.js + Express (backend)",
    "  • React/Angular/Vue (frontend)",
    "  • MongoDB (NoSQL database)",
    "",
    "✓ Benefits: Unified language, faster development",
    "✓ For employee/patient enrollment system"
])

# Summary Slide
add_content_slide(prs, "Implementation Summary", [
    "✓ 12 Questions Analyzed Against Current HMS Architecture",
    "",
    "✓ Current Stack:",
    "  • Backend: Python Flask",
    "  • Frontend: Vanilla JavaScript + HTML/CSS",
    "  • Database: SQL",
    "",
    "✓ Enhancements Recommended:",
    "  • Add Node.js/npm for dependency management",
    "  • Implement jQuery/AngularJS for better UI",
    "  • Consider Full-Stack JS migration"
])

# Save presentation
output_path = r"c:\Users\ZAIN\Desktop\zain hms\HMS_Technical_Answers.pptx"
prs.save(output_path)
print("PowerPoint presentation created successfully!")
print("Saved to: " + output_path)

// script.js – FINAL COMPLETE VERSION
// Includes your original Login/Register + All CampusHub Features

document.addEventListener('DOMContentLoaded', function () {
    const currentUser = localStorage.getItem('currentUser');
    const user = currentUser ? JSON.parse(currentUser) : null;

    // ==================== PROTECTED PAGES REDIRECT ====================
    const protectedPages = ['main.html', 'resources.html', 'uploads.html', 'downloads.html', 'personalInfo.html', 'contact.html'];
    if (!currentUser && protectedPages.some(p => location.pathname.includes(p))) {
        window.location.href = 'login.html';
        return;
    }

    // ==================== YOUR ORIGINAL LOGIN / REGISTER FUNCTIONALITY ====================
    // === REGISTER FUNCTIONALITY ===
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const firstName = document.getElementById('first-name').value.trim();
            const lastName = document.getElementById('last-name').value.trim();
            const email = document.getElementById('email').value.trim().toLowerCase();
            const username = document.getElementById('username').value.trim().toLowerCase();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            const errorElement = document.getElementById('registerError');

            errorElement.textContent = '';

            if (!firstName || !lastName || !email || !username || !password) {
                errorElement.textContent = 'All fields are required.';
                return;
            }
            if (password !== confirmPassword) {
                errorElement.textContent = 'Passwords do not match.';
                return;
            }
            if (password.length < 6) {
                errorElement.textContent = 'Password must be at least 6 characters.';
                return;
            }

            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const exists = users.some(u => u.username === username || u.email === email);
            if (exists) {
                errorElement.textContent = 'Username or email already taken.';
                return;
            }

            const newUser = { firstName, lastName, email, username, password, registeredAt: new Date().toISOString() };
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(newUser));

            showToast('Registration successful! Welcome, ' + firstName + '!', 'success');
            setTimeout(() => window.location.href = 'main.html', 1000);
        });
    }

    // === LOGIN FUNCTIONALITY ===
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const identifier = document.getElementById('username').value.trim().toLowerCase();
            const password = document.getElementById('password').value;
            const errorElement = document.getElementById('loginError');

            errorElement.textContent = '';

            if (!identifier || !password) {
                errorElement.textContent = 'Please enter both fields.';
                return;
            }

            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => (u.username === identifier || u.email === identifier) && u.password === password);

            if (!user) {
                errorElement.textContent = 'Invalid username/email or password.';
                return;
            }

            localStorage.setItem('currentUser', JSON.stringify(user));
            showToast('Welcome back, ' + (user.firstName || user.username) + '!', 'success');
            setTimeout(() => window.location.href = 'main.html', 1000);
        });
    }
	
	    // HAMBURGER MENU TOGGLE
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');

    if (hamburgerBtn && navMenu) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });

        // Close menu when clicking a link
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                hamburgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
            }
        });
    }

        // ==================== MAIN DASHBOARD – FULL FUNCTIONALITY ====================
    if (location.pathname.includes('main.html') && user) {
        // 1. Welcome Message + Name
        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) {
            userNameSpan.textContent = user.firstName || user.username;
        }

        // 2. Today's Full Date
        const dateSpan = document.getElementById('currentDate');
        if (dateSpan) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateSpan.textContent = new Date().toLocaleDateString('en-ZA', options);
        }

        // 3. Auto Attendance with Feedback
        const today = new Date().toISOString().split('T')[0];
        let attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
        const attendanceStatus = document.getElementById('attendanceStatus');

        if (!attendance[today]?.some(e => e.username === user.username)) {
            attendance[today] = attendance[today] || [];
            const timeNow = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
            attendance[today].push({
                username: user.username,
                name: `${user.firstName} ${user.lastName}`,
                time: timeNow
            });
            localStorage.setItem('attendance', JSON.stringify(attendance));
            if (attendanceStatus) attendanceStatus.textContent = `Attendance marked today at ${timeNow}`;
            showToast('Attendance marked successfully', 'success');
        } else {
            const userEntry = attendance[today].find(e => e.username === user.username);
            if (attendanceStatus) attendanceStatus.textContent = `You signed in at ${userEntry.time}`;
        }

        // 4. Dynamic Upcoming Assessments (from school assignments)
        const tbody = document.getElementById('assessmentsBody');
        const noAssessMsg = document.getElementById('noAssessments');
        let schoolAssignments = JSON.parse(localStorage.getItem('schoolAssignments') || '[]');

        // Seed default school assignments if none exist
        if (schoolAssignments.length === 0) {
            schoolAssignments = [
                { id: 1, title: "Mathematics Quiz – Term 2", subject: "Mathematics", uploadedAt: "10 Nov 2025" },
                { id: 2, title: "Physics Practical Report", subject: "Physics", uploadedAt: "12 Nov 2025" },
                { id: 3, title: "English Literature Essay", subject: "English", uploadedAt: "15 Nov 2025" }
            ];
            localStorage.setItem('schoolAssignments', JSON.stringify(schoolAssignments));
        }

        if (schoolAssignments.length === 0) {
            if (noAssessMsg) noAssessMsg.style.display = 'block';
        } else {
            if (noAssessMsg) noAssessMsg.style.display = 'none';
            if (tbody) {
                tbody.innerHTML = '';
                const todayDate = new Date();
                todayDate.setHours(0,0,0,0);

                schoolAssignments.forEach(assign => {
                    const dueMatch = assign.title.match(/\d{1,2}\s[A-Za-z]+/) || "30 Nov";
                    const dueDate = new Date(dueMatch + " 2025");
                    const diffDays = Math.ceil((dueDate - todayDate) / (86400000));

                    const statusText = diffDays < 0 ? 'Overdue' : diffDays === 0 ? 'Due Today!' : `Due in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
                    const statusClass = diffDays < 0 ? 'overdue' : diffDays <= 3 ? 'urgent' : 'pending';

                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${assign.subject}</td>
                        <td>Assignment</td>
                        <td>${dueDate.toLocaleDateString('en-ZA', {day:'numeric', month:'short'})}</td>
                        <td><span class="status ${statusClass}">${statusText}</span></td>
                    `;
                    tbody.appendChild(row);
                });
            }
        }
    }

    // ==================== DOWNLOADS PAGE – SCHOOL ASSIGNMENTS ====================
    if (location.pathname.includes('downloads.html')) {
        const container = document.querySelector('.download-list');
        if (!container) return;
        container.innerHTML = '';

        let schoolAssignments = JSON.parse(localStorage.getItem('schoolAssignments') || '[]');
        if (schoolAssignments.length === 0) {
            schoolAssignments = [
                { title: "Mathematics Quiz – Term 2", subject: "Mathematics", filename: "math-quiz-term2.pdf", uploadedAt: "10 Nov 2025", size: 1048576 },
                { title: "Physics Practical Report", subject: "Physics", filename: "physics-practical.pdf", uploadedAt: "12 Nov 2025", size: 2109440 },
                { title: "English Literature Essay", subject: "English", filename: "english-essay.pdf", uploadedAt: "15 Nov 2025", size: 524288 }
            ];
            localStorage.setItem('schoolAssignments', JSON.stringify(schoolAssignments));
        }

        schoolAssignments.forEach(assign => {
            const item = document.createElement('div');
            item.className = 'download-item';
            item.innerHTML = `
                <div class="download-info">
                    <h3>${assign.title}</h3>
                    <p>Subject: ${assign.subject} | Issued: ${assign.uploadedAt} | ${(assign.size/1024/1024).toFixed(1)} MB</p>
                </div>
                <a href="files/${assign.filename}" download class="btn">Download</a>
            `;
            container.appendChild(item);
        });
    }
    // ==================== UPLOADS PAGE – WORKING 100% ====================
    const uploadForm = document.getElementById('assessmentUpload');
    if (uploadForm) {
        uploadForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Re-get current user safely
            const currentUserData = localStorage.getItem('currentUser');
            if (!currentUserData) {
                showToast('Please log in again', 'error');
                setTimeout(() => location.href = 'login.html', 1500);
                return;
            }

            const user = JSON.parse(currentUserData);

            const title = document.getElementById('assess-title').value.trim();
            const subject = document.getElementById('assess-subject').value;
            const fileInput = document.getElementById('assess-file');
            const statusDiv = document.getElementById('uploadStatus');

            // Validation
            if (!title || !subject || !fileInput.files[0]) {
                statusDiv.innerHTML = '<span style="color:#e74c3c;">All fields are required</span>';
                return;
            }
            if (fileInput.files[0].type !== 'application/pdf') {
                statusDiv.innerHTML = '<span style="color:#e74c3c;">Only PDF files allowed</span>';
                return;
            }
            if (fileInput.files[0].size > 10 * 1024 * 1024) {
                statusDiv.innerHTML = '<span style="color:#e74c3c;">File too large (max 10MB)</span>';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (ev) {
                const submission = {
                    id: Date.now(),
                    title,
                    subject,
                    filename: fileInput.files[0].name,
                    size: fileInput.files[0].size,
                    submittedBy: user.username,
                    fullName: `${user.firstName} ${user.lastName}`,
                    submittedAt: new Date().toLocaleString(),
                    dataUrl: ev.target.result
                };

                // Save submission
                let submissions = JSON.parse(localStorage.getItem('studentSubmissions') || '[]');
                submissions.unshift(submission); // newest first
                localStorage.setItem('studentSubmissions', JSON.stringify(submissions));

                // Success feedback
                statusDiv.innerHTML = '<span style="color:#27ae60;">Uploaded successfully!</span>';
                showToast('Assignment submitted successfully!', 'success');
                uploadForm.reset();
                setTimeout(() => statusDiv.innerHTML = '', 5000);
            };

            reader.onerror = () => {
                statusDiv.innerHTML = '<span style="color:#e74c3c;">Upload failed. Try again.</span>';
            };

            reader.readAsDataURL(fileInput.files[0]);
        });
    }
	
	
    // ==================== PERSONAL INFORMATION – EDITABLE PHONE ====================
    if (location.pathname.includes('personalInfo.html') && user) {
        const editBtn = document.getElementById('editBtn');
        const saveBtn = document.getElementById('saveBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const status = document.getElementById('saveStatus');
        let originalPhone = user.phone || '';

        document.getElementById('fullName').value = `${user.firstName} ${user.lastName}`;
        document.getElementById('email').value = user.email;
        document.getElementById('studentId').value = user.studentId || 'STU' + Math.floor(100000 + Math.random()*900000);
        document.getElementById('phone').value = user.phone || '+27 82 123 4567';
        document.getElementById('program').value = user.program || 'BSc Computer Science';
        document.getElementById('year').value = user.year || '2nd Year';

        editBtn.onclick = () => {
            document.getElementById('phone').removeAttribute('readonly');
            document.getElementById('phone').focus();
            editBtn.style.display = 'none';
            saveBtn.style.display = 'inline-block';
            cancelBtn.style.display = 'inline-block';
        };

        cancelBtn.onclick = () => {
            document.getElementById('phone').value = originalPhone || '+27 82 123 4567';
            document.getElementById('phone').setAttribute('readonly', true);
            editBtn.style.display = 'inline-block';
            saveBtn.style.display = 'none';
            cancelBtn.style.display = 'none';
            status.textContent = 'Changes cancelled.';
            status.style.color = '#415a77';
            setTimeout(() => status.textContent = '', 2000);
        };

        saveBtn.onclick = () => {
            const newPhone = document.getElementById('phone').value.trim();
            if (newPhone && !/^\+?\d{10,15}$/.test(newPhone.replace(/\s/g,''))) {
                status.textContent = 'Invalid phone number.';
                status.style.color = '#415a77';
                return;
            }

            user.phone = newPhone;
            let allUsers = JSON.parse(localStorage.getItem('users') || '[]');
            const idx = allUsers.findIndex(u => u.username === user.username);
            if (idx !== -1) allUsers[idx].phone = newPhone;
            localStorage.setItem('users', JSON.stringify(allUsers));
            localStorage.setItem('currentUser', JSON.stringify(user));

            document.getElementById('phone').setAttribute('readonly', true);
            editBtn.style.display = 'inline-block';
            saveBtn.style.display = 'none';
            cancelBtn.style.display = 'none';
            status.textContent = 'Details saved!';
            status.style.color = '#415a77';
            setTimeout(() => status.textContent = '', 3000);
            showToast('Profile updated!', 'success');
        };
    }

    // ==================== CONTACT US PAGE – FORM SUBMISSION ====================
    const contactForm = document.querySelector('form.auth-form');
    if (contactForm && location.pathname.includes('contact.html')) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('cName').value.trim();
            const email = document.getElementById('cEmail').value.trim();
            const subject = document.getElementById('cSubject').value.trim();
            const message = document.getElementById('cMessage').value.trim();

            if (!name || !email || !subject || !message) {
                showToast('Please fill all fields', 'error');
                return;
            }

            // Save message (demo)
            const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
            messages.push({ name, email, subject, message, date: new Date().toLocaleString() });
            localStorage.setItem('contactMessages', JSON.stringify(messages));

            showToast('Thank you! Your message has been sent', 'success');
            contactForm.reset();
        });
    }

    // ==================== LOGOUT ====================
    document.getElementById('logout')?.addEventListener('click', e => {
        e.preventDefault();
        if (confirm('Log out of EduTrack?')) {
            localStorage.removeItem('currentUser');
            showToast('Logged out successfully', 'info');
            setTimeout(() => location.href = 'login.html', 800);
        }
    });

    // ==================== TOAST NOTIFICATIONS ====================
    function showToast(message, type = 'success') {
        const colors = { success: '#3ce789', error: '#e74c3c', info: '#778da9' };
        const toast = document.createElement('div');
        toast.textContent = message;
        Object.assign(toast.style, {
            position:'fixed', bottom:'30px', right:'30px', background: colors[type],
            color:'white', padding:'16px 24px', borderRadius:'12px', zIndex:'10000',
            boxShadow:'0 10px 30px rgba(0,0,0,0.3)', fontWeight:'600',
            transform:'translateY(100px)', transition:'all 0.4s ease'
        });
        document.body.appendChild(toast);
        setTimeout(() => toast.style.transform = 'translateY(0)', 100);
        setTimeout(() => {
            toast.style.transform = 'translateY(100px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
});
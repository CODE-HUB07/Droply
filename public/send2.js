
document.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // Theme Toggle Functionality
    // ==========================================

    const themeToggle = document.getElementById('themeToggle');

    if (themeToggle) {
        const toggleIcon = themeToggle.querySelector('.toggle-icon');

        // Check for saved theme preference
        const currentTheme = localStorage.getItem('theme') || 'light';

        document.documentElement.setAttribute('data-theme', currentTheme);

        updateToggleIcon(currentTheme);

        themeToggle.addEventListener('click', function() {

            const currentTheme = document.documentElement.getAttribute('data-theme');

            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);

            localStorage.setItem('theme', newTheme);

            updateToggleIcon(newTheme);
        });

        function updateToggleIcon(theme) {
            if (toggleIcon) {
                toggleIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
            }
        }
    }


    // ==========================================
    // Drag and Drop Functionality
    // ==========================================

    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('file');
    const fileList = document.getElementById('fileList');

    // Use shared file selection state
    let selectedFiles = [];

    const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB


    // ==========================================
    // Prevent Default Drag Behaviors
    // ==========================================

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }


    // ==========================================
    // Highlight Drop Area
    // ==========================================

    function highlight() {
        uploadArea.classList.add('drag-over');
    }

    function unhighlight() {
        uploadArea.classList.remove('drag-over');
    }


    // ==========================================
    // Handle Dropped Files
    // ==========================================

    function handleDrop(e) {
        const files = e.dataTransfer.files;
        handleFiles(files);
    }


    // ==========================================
    // Handle File Selection
    // ==========================================

    function handleFileSelect(e) {
        const files = e.target.files;
        handleFiles(files);
    }


    // ==========================================
    // Handle Files
    // ==========================================

    function handleFiles(files) {

        const newFiles = Array.from(files);

        if (newFiles.length === 0) {
            return;
        }

        // Validate file size
        for (const file of newFiles) {

            if (file.size > MAX_FILE_SIZE) {
                alert(`File "${file.name}" exceeds the 100MB limit.`);
                return;
            }
        }

        selectedFiles = newFiles;

        // Synchronize files with the input element.
        // This is important for drag-and-drop uploads.
        if (fileInput) {
            const dataTransfer = new DataTransfer();

            selectedFiles.forEach(file => {
                dataTransfer.items.add(file);
            });

            fileInput.files = dataTransfer.files;
        }

        // Synchronize with send.js
        window.selectedFiles = selectedFiles;

        displayFiles(selectedFiles);

        // Update progress steps
        updateProgressStep(2);
    }


    // ==========================================
    // Display Selected Files
    // ==========================================

    function displayFiles(files) {

        if (!fileList) return;

        fileList.innerHTML = '';

        files.forEach((file, index) => {

            const fileItem = document.createElement('div');

            fileItem.className = 'file-item';

            const fileInfo = document.createElement('div');
            fileInfo.className = 'file-info';

            const fileIcon = document.createElement('div');
            fileIcon.className = 'file-icon';
            fileIcon.textContent = getFileIcon(file.name);

            const fileDetails = document.createElement('div');
            fileDetails.className = 'file-details';

            const fileName = document.createElement('h5');
            fileName.textContent = file.name;

            const fileSize = document.createElement('span');
            fileSize.textContent = formatFileSize(file.size);

            fileDetails.appendChild(fileName);
            fileDetails.appendChild(fileSize);

            fileInfo.appendChild(fileIcon);
            fileInfo.appendChild(fileDetails);

            // Remove file button
            const removeButton = document.createElement('button');

            removeButton.className = 'remove-file';
            removeButton.type = 'button';

            removeButton.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6L18 18"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"/>
                </svg>
            `;

            removeButton.addEventListener('click', function() {
                removeFile(index);
            });

            fileItem.appendChild(fileInfo);
            fileItem.appendChild(removeButton);

            fileList.appendChild(fileItem);
        });
    }


    // ==========================================
    // Get File Icon
    // ==========================================

    function getFileIcon(filename) {

        const extension = filename.split('.').pop().toLowerCase();

        const iconMap = {
            'pdf': '📄',
            'doc': '📝',
            'docx': '📝',
            'txt': '📄',
            'jpg': '🖼️',
            'jpeg': '🖼️',
            'png': '🖼️',
            'gif': '🖼️',
            'mp4': '🎥',
            'avi': '🎥',
            'mp3': '🎵',
            'wav': '🎵',
            'zip': '🗜️',
            'rar': '🗜️',
            'default': '📁'
        };

        return iconMap[extension] || iconMap.default;
    }


    // ==========================================
    // Format File Size
    // ==========================================

    function formatFileSize(bytes) {

        if (bytes === 0) return '0 Bytes';

        const k = 1024;

        const sizes = ['Bytes', 'KB', 'MB', 'GB'];

        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat(
            (bytes / Math.pow(k, i)).toFixed(2)
        ) + ' ' + sizes[i];
    }


    // ==========================================
    // Remove Selected File
    // ==========================================

    window.removeFile = function(index) {

        selectedFiles.splice(index, 1);

        // Synchronize with file input
        if (fileInput) {

            const dataTransfer = new DataTransfer();

            selectedFiles.forEach(file => {
                dataTransfer.items.add(file);
            });

            fileInput.files = dataTransfer.files;
        }

        // Synchronize with send.js
        window.selectedFiles = selectedFiles;

        displayFiles(selectedFiles);

        if (selectedFiles.length === 0) {

            if (fileInput) {
                fileInput.value = '';
            }

            updateProgressStep(1);
        }
    };


    // ==========================================
    // Progress Step Functionality
    // ==========================================

    function updateProgressStep(step) {

        const steps = document.querySelectorAll('.progress-step');

        steps.forEach((stepEl, index) => {

            if (index < step) {
                stepEl.classList.add('active');
            } else {
                stepEl.classList.remove('active');
            }
        });
    }


    // ==========================================
    // Register Drag and Drop Events
    // ==========================================

    if (uploadArea && fileInput) {

        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {

            uploadArea.addEventListener(eventName, preventDefaults, false);

            document.body.addEventListener(eventName, preventDefaults, false);

        });

        // Highlight drop area
        ['dragenter', 'dragover'].forEach(eventName => {

            uploadArea.addEventListener(eventName, highlight, false);

        });

        // Remove highlight
        ['dragleave', 'drop'].forEach(eventName => {

            uploadArea.addEventListener(eventName, unhighlight, false);

        });

        // Handle dropped files
        uploadArea.addEventListener('drop', handleDrop, false);

        // Handle manually selected files
        fileInput.addEventListener('change', handleFileSelect, false);
    }


    // ==========================================
    // Form Validation Progress
    // ==========================================

    const nameInput = document.getElementById('name');

    if (nameInput) {

        nameInput.addEventListener('input', function() {

            if (this.value.trim()) {
                updateProgressStep(1);
            }

        });
    }

});

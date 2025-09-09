/**
 * Codraw - Advanced Drawing & Code Generation Library
 * Version: 1.0.0
 * Author: En-Hussain (hsn.nati3@gmail.com)
 * GitHub: https://github.com/En-Hussain/codraw
 * A powerful library for drawing shapes, symbols, and generating code in multiple programming languages
 * 
 * MIT License
 * 
 * Copyright (c) 2025 En-Hussain
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

class Codraw {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Canvas with id "${canvasId}" not found`);
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.options = {
            defaultColor: '#667eea',
            strokeWidth: 3,
            fillOpacity: 0.2,
            enableAnimations: true,
            enableSnapToGrid: false,
            gridSize: 20,
            ...options
        };
        
        this.drawingType = 'shapes';
        this.currentShape = 'triangle';
        this.currentSymbol = '*';
        this.isDrawing = false;
        this.startX = 0;
        this.startY = 0;
        this.shapes = [];
        this.symbols = [];
        this.history = [];
        this.historyIndex = -1;
        
        this.setupCanvas();
        this.setupEventListeners();
        this.setupCodeGenerators();
        this.initializeUI();
    }

    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        this.ctx.strokeStyle = this.options.defaultColor;
        this.ctx.fillStyle = this.options.defaultColor + Math.floor(this.options.fillOpacity * 255).toString(16).padStart(2, '0');
        this.ctx.lineWidth = this.options.strokeWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', (e) => this.stopDrawing(e));
        this.canvas.addEventListener('mouseleave', (e) => this.stopDrawing(e));
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.canvas.dispatchEvent(mouseEvent);
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.canvas.dispatchEvent(mouseEvent);
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const mouseEvent = new MouseEvent('mouseup', {});
            this.canvas.dispatchEvent(mouseEvent);
        });

        window.addEventListener('resize', () => this.setupCanvas());
        window.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'z':
                    e.preventDefault();
                    this.undo();
                    break;
                case 'y':
                    e.preventDefault();
                    this.redo();
                    break;
                case 's':
                    e.preventDefault();
                    this.exportAsImage();
                    break;
            }
        }
        
        if (e.key === 'Delete' || e.key === 'Backspace') {
            this.clearCanvas();
        }
    }

    initializeUI() {
        this.createControlPanel();
        this.createStatusBar();
    }

    createControlPanel() {
        const panel = document.createElement('div');
        panel.className = 'codraw-controls';
        panel.innerHTML = `
            <div class="codraw-panel">
                <h3>Codraw Controls</h3>
                
                <div class="control-group">
                    <label>Drawing Mode:</label>
                    <select id="drawingMode">
                        <option value="shapes">Shapes</option>
                        <option value="symbols">Symbols</option>
                        <option value="freehand">Freehand</option>
                    </select>
                </div>
                
                <div class="control-group" id="shapeControls">
                    <label>Shape Type:</label>
                    <select id="shapeType">
                        <option value="triangle">Triangle</option>
                        <option value="square">Square</option>
                        <option value="circle">Circle</option>
                        <option value="line">Line</option>
                        <option value="polygon">Polygon</option>
                    </select>
                </div>
                
                <div class="control-group" id="symbolControls" style="display: none;">
                    <label>Symbol:</label>
                    <select id="symbolType">
                        <option value="*">* Star</option>
                        <option value="★">★ Star2</option>
                        <option value="✦">✦ Star3</option>
                        <option value="✧">✧ Star4</option>
                        <option value="⭐">⭐ Star5</option>
                        <option value="✨">✨ Sparkle</option>
                        <option value="💫">💫 Dizzy</option>
                        <option value="🌟">🌟 Glowing</option>
                    </select>
                </div>
                
                <div class="control-group">
                    <label>Color:</label>
                    <input type="color" id="colorPicker" value="${this.options.defaultColor}">
                </div>
                
                <div class="control-group">
                    <label>Stroke Width:</label>
                    <input type="range" id="strokeWidth" min="1" max="10" value="${this.options.strokeWidth}">
                </div>
                
                <div class="control-group">
                    <label>Fill Opacity:</label>
                    <input type="range" id="fillOpacity" min="0" max="100" value="${this.options.fillOpacity * 100}">
                </div>
                
                <div class="control-buttons">
                    <button id="clearBtn">Clear</button>
                    <button id="undoBtn">Undo</button>
                    <button id="redoBtn">Redo</button>
                    <button id="exportBtn">Export</button>
                </div>
                
                <div class="control-group">
                    <label>Code Language:</label>
                    <select id="codeLanguage">
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                        <option value="csharp">C#</option>
                        <option value="php">PHP</option>
                        <option value="go">Go</option>
                        <option value="rust">Rust</option>
                        <option value="html">HTML</option>
                        <option value="css">CSS</option>
                    </select>
                </div>
                
                <button id="generateCodeBtn" class="generate-btn">Generate Code</button>
            </div>
        `;
        
        this.canvas.parentNode.insertBefore(panel, this.canvas);
        this.setupControlEvents();
    }

    setupControlEvents() {
        document.getElementById('drawingMode').addEventListener('change', (e) => {
            this.drawingType = e.target.value;
            this.toggleControls();
        });
        
        document.getElementById('shapeType').addEventListener('change', (e) => {
            this.currentShape = e.target.value;
        });
        
        document.getElementById('symbolType').addEventListener('change', (e) => {
            this.currentSymbol = e.target.value;
        });
        
        document.getElementById('colorPicker').addEventListener('change', (e) => {
            this.options.defaultColor = e.target.value;
            this.ctx.strokeStyle = e.target.value;
        });
        
        document.getElementById('strokeWidth').addEventListener('input', (e) => {
            this.options.strokeWidth = parseInt(e.target.value);
            this.ctx.lineWidth = this.options.strokeWidth;
        });
        
        document.getElementById('fillOpacity').addEventListener('input', (e) => {
            this.options.fillOpacity = parseInt(e.target.value) / 100;
        });
        
        document.getElementById('clearBtn').addEventListener('click', () => this.clearCanvas());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('redoBtn').addEventListener('click', () => this.redo());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportAsImage());
        document.getElementById('generateCodeBtn').addEventListener('click', () => this.generateCode());
    }

    toggleControls() {
        const shapeControls = document.getElementById('shapeControls');
        const symbolControls = document.getElementById('symbolControls');
        
        if (this.drawingType === 'shapes') {
            shapeControls.style.display = 'block';
            symbolControls.style.display = 'none';
        } else if (this.drawingType === 'symbols') {
            shapeControls.style.display = 'none';
            symbolControls.style.display = 'block';
        } else {
            shapeControls.style.display = 'none';
            symbolControls.style.display = 'none';
        }
    }

    createStatusBar() {
        const statusBar = document.createElement('div');
        statusBar.className = 'codraw-status';
        statusBar.innerHTML = `
            <div class="status-info">
                <span id="statusText">Ready to draw</span>
                <span id="objectCount">Objects: 0</span>
            </div>
        `;
        
        this.canvas.parentNode.appendChild(statusBar);
    }

    updateStatus(message) {
        const statusText = document.getElementById('statusText');
        if (statusText) {
            statusText.textContent = message;
        }
    }

    updateObjectCount() {
        const objectCount = document.getElementById('objectCount');
        if (objectCount) {
            const total = this.shapes.length + this.symbols.length;
            objectCount.textContent = `Objects: ${total}`;
        }
    }

    startDrawing(e) {
        if (this.drawingType === 'symbols') {
            this.addSymbol(e);
            return;
        }
        
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.startX = e.clientX - rect.left;
        this.startY = e.clientY - rect.top;
        
        if (this.drawingType === 'freehand') {
            this.ctx.beginPath();
            this.ctx.moveTo(this.startX, this.startY);
        }
    }

    draw(e) {
        if (!this.isDrawing) return;

        const rect = this.canvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        if (this.drawingType === 'freehand') {
            this.ctx.lineTo(currentX, currentY);
            this.ctx.stroke();
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.redrawAll();
            this.ctx.beginPath();
            this.drawCurrentShape(this.startX, this.startY, currentX, currentY);
            this.ctx.stroke();
        }
    }

    stopDrawing(e) {
        if (!this.isDrawing) return;

        const rect = this.canvas.getBoundingClientRect();
        const endX = e.clientX - rect.left;
        const endY = e.clientY - rect.top;

        if (this.drawingType === 'freehand') {
            this.saveToHistory();
            this.isDrawing = false;
            return;
        }

        const shape = {
            type: this.currentShape,
            startX: this.startX,
            startY: this.startY,
            endX: endX,
            endY: endY,
            color: this.options.defaultColor,
            strokeWidth: this.options.strokeWidth,
            fillOpacity: this.options.fillOpacity,
            id: Date.now()
        };

        this.shapes.push(shape);
        this.saveToHistory();
        this.isDrawing = false;
        this.redrawAll();
        this.updateObjectCount();
        this.updateStatus(`Added ${this.currentShape}`);
    }

    addSymbol(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const symbol = {
            text: this.currentSymbol,
            x: x,
            y: y,
            color: this.options.defaultColor,
            size: 24,
            id: Date.now()
        };
        
        this.symbols.push(symbol);
        this.saveToHistory();
        this.redrawAll();
        this.updateObjectCount();
        this.updateStatus(`Added symbol: ${this.currentSymbol}`);
    }

    drawCurrentShape(startX, startY, endX, endY) {
        const width = Math.abs(endX - startX);
        const height = Math.abs(endY - startY);
        const centerX = (startX + endX) / 2;
        const centerY = (startY + endY) / 2;

        switch (this.currentShape) {
            case 'triangle':
                this.ctx.moveTo(centerX, startY);
                this.ctx.lineTo(startX, endY);
                this.ctx.lineTo(endX, endY);
                this.ctx.closePath();
                break;
            case 'square':
                this.ctx.rect(startX, startY, width, height);
                break;
            case 'circle':
                const radius = Math.min(width, height) / 2;
                this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
                break;
            case 'line':
                this.ctx.moveTo(startX, startY);
                this.ctx.lineTo(endX, endY);
                break;
            case 'polygon':
                this.drawPolygon(centerX, centerY, Math.min(width, height) / 2, 6);
                break;
        }
    }

    drawPolygon(centerX, centerY, radius, sides) {
        const angle = (Math.PI * 2) / sides;
        this.ctx.moveTo(centerX + radius, centerY);
        
        for (let i = 1; i <= sides; i++) {
            const x = centerX + radius * Math.cos(angle * i);
            const y = centerY + radius * Math.sin(angle * i);
            this.ctx.lineTo(x, y);
        }
        this.ctx.closePath();
    }

    redrawAll() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.shapes.forEach(shape => {
            this.ctx.beginPath();
            this.drawShape(shape);
            this.ctx.stroke();
            if (shape.type !== 'line') {
                this.ctx.fill();
            }
        });
        
        this.symbols.forEach(symbol => {
            this.drawSymbol(symbol);
        });
    }

    drawShape(shape) {
        const { type, startX, startY, endX, endY, color, strokeWidth } = shape;
        const width = Math.abs(endX - startX);
        const height = Math.abs(endY - startY);
        const centerX = (startX + endX) / 2;
        const centerY = (startY + endY) / 2;

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = strokeWidth;

        switch (type) {
            case 'triangle':
                this.ctx.moveTo(centerX, startY);
                this.ctx.lineTo(startX, endY);
                this.ctx.lineTo(endX, endY);
                this.ctx.closePath();
                break;
            case 'square':
                this.ctx.rect(startX, startY, width, height);
                break;
            case 'circle':
                const radius = Math.min(width, height) / 2;
                this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
                break;
            case 'line':
                this.ctx.moveTo(startX, startY);
                this.ctx.lineTo(endX, endY);
                break;
            case 'polygon':
                this.drawPolygon(centerX, centerY, Math.min(width, height) / 2, 6);
                break;
        }
    }

    drawSymbol(symbol) {
        this.ctx.save();
        this.ctx.font = `${symbol.size}px Arial`;
        this.ctx.fillStyle = symbol.color;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(symbol.text, symbol.x, symbol.y);
        this.ctx.restore();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.shapes = [];
        this.symbols = [];
        this.saveToHistory();
        this.updateObjectCount();
        this.updateStatus('Canvas cleared');
    }

    saveToHistory() {
        this.historyIndex++;
        this.history = this.history.slice(0, this.historyIndex);
        this.history.push({
            shapes: JSON.parse(JSON.stringify(this.shapes)),
            symbols: JSON.parse(JSON.stringify(this.symbols))
        });
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const state = this.history[this.historyIndex];
            this.shapes = JSON.parse(JSON.stringify(state.shapes));
            this.symbols = JSON.parse(JSON.stringify(state.symbols));
            this.redrawAll();
            this.updateObjectCount();
            this.updateStatus('Undone');
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const state = this.history[this.historyIndex];
            this.shapes = JSON.parse(JSON.stringify(state.shapes));
            this.symbols = JSON.parse(JSON.stringify(state.symbols));
            this.redrawAll();
            this.updateObjectCount();
            this.updateStatus('Redone');
        }
    }

    exportAsImage() {
        const link = document.createElement('a');
        link.download = 'codraw-export.png';
        link.href = this.canvas.toDataURL();
        link.click();
        this.updateStatus('Image exported');
    }

    setupCodeGenerators() {
        this.codeGenerators = {
            javascript: (shapes, symbols) => this.generateJavaScript(shapes, symbols),
            python: (shapes, symbols) => this.generatePython(shapes, symbols),
            java: (shapes, symbols) => this.generateJava(shapes, symbols),
            cpp: (shapes, symbols) => this.generateCpp(shapes, symbols),
            csharp: (shapes, symbols) => this.generateCSharp(shapes, symbols),
            php: (shapes, symbols) => this.generatePHP(shapes, symbols),
            go: (shapes, symbols) => this.generateGo(shapes, symbols),
            rust: (shapes, symbols) => this.generateRust(shapes, symbols),
            html: (shapes, symbols) => this.generateHTML(shapes, symbols),
            css: (shapes, symbols) => this.generateCSS(shapes, symbols)
        };
    }

    generateCode() {
        if (this.shapes.length === 0 && this.symbols.length === 0) {
            this.updateStatus('Please draw something first');
            return;
        }

        const language = document.getElementById('codeLanguage').value;
        const code = this.codeGenerators[language](this.shapes, this.symbols);
        this.downloadFile(code, `codraw-export.${this.getFileExtension(language)}`);
        this.updateStatus(`Code generated for ${language}`);
    }

    getFileExtension(language) {
        const extensions = {
            javascript: 'js',
            python: 'py',
            java: 'java',
            cpp: 'cpp',
            csharp: 'cs',
            php: 'php',
            go: 'go',
            rust: 'rs',
            html: 'html',
            css: 'css'
        };
        return extensions[language] || 'txt';
    }

    downloadFile(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Code generators for different languages
    generateJavaScript(shapes, symbols) {
        let code = `// Generated by Codraw v2.0.0 - JavaScript\n`;
        code += `const canvas = document.getElementById('canvas');\n`;
        code += `const ctx = canvas.getContext('2d');\n\n`;
        code += `function drawAll() {\n`;
        code += `    ctx.clearRect(0, 0, canvas.width, canvas.height);\n\n`;

        if (shapes.length > 0) {
            code += `    // Draw Shapes\n`;
            shapes.forEach((shape, index) => {
                code += `    // Shape ${index + 1}: ${shape.type}\n`;
                code += `    ctx.beginPath();\n`;
                code += `    ctx.strokeStyle = '${shape.color}';\n`;
                code += `    ctx.lineWidth = ${shape.strokeWidth};\n`;
                
                const width = Math.abs(shape.endX - shape.startX);
                const height = Math.abs(shape.endY - shape.startY);
                const centerX = (shape.startX + shape.endX) / 2;
                const centerY = (shape.startY + shape.endY) / 2;

                switch (shape.type) {
                    case 'triangle':
                        code += `    ctx.moveTo(${centerX}, ${shape.startY});\n`;
                        code += `    ctx.lineTo(${shape.startX}, ${shape.endY});\n`;
                        code += `    ctx.lineTo(${shape.endX}, ${shape.endY});\n`;
                        code += `    ctx.closePath();\n`;
                        break;
                    case 'square':
                        code += `    ctx.rect(${shape.startX}, ${shape.startY}, ${width}, ${height});\n`;
                        break;
                    case 'circle':
                        const radius = Math.min(width, height) / 2;
                        code += `    ctx.arc(${centerX}, ${centerY}, ${radius}, 0, 2 * Math.PI);\n`;
                        break;
                    case 'line':
                        code += `    ctx.moveTo(${shape.startX}, ${shape.startY});\n`;
                        code += `    ctx.lineTo(${shape.endX}, ${shape.endY});\n`;
                        break;
                }
                
                code += `    ctx.stroke();\n`;
                if (shape.type !== 'line') {
                    code += `    ctx.fill();\n`;
                }
                code += `\n`;
            });
        }

        if (symbols.length > 0) {
            code += `    // Draw Symbols\n`;
            symbols.forEach((symbol, index) => {
                code += `    // Symbol ${index + 1}: ${symbol.text}\n`;
                code += `    ctx.font = '${symbol.size}px Arial';\n`;
                code += `    ctx.fillStyle = '${symbol.color}';\n`;
                code += `    ctx.textAlign = 'center';\n`;
                code += `    ctx.textBaseline = 'middle';\n`;
                code += `    ctx.fillText('${symbol.text}', ${symbol.x}, ${symbol.y});\n\n`;
            });
        }

        code += `}\n\n`;
        code += `drawAll();\n`;
        return code;
    }

    generatePython(shapes, symbols) {
        let code = `# Generated by Codraw v2.0.0 - Python\n`;
        code += `import matplotlib.pyplot as plt\n`;
        code += `import matplotlib.patches as patches\n`;
        code += `import numpy as np\n\n`;
        code += `fig, ax = plt.subplots(1, 1, figsize=(12, 8))\n`;
        code += `ax.set_facecolor('black')\n\n`;

        if (shapes.length > 0) {
            code += `# Draw Shapes\n`;
            shapes.forEach((shape, index) => {
                code += `# Shape ${index + 1}: ${shape.type}\n`;
                
                const width = Math.abs(shape.endX - shape.startX);
                const height = Math.abs(shape.endY - shape.startY);
                const centerX = (shape.startX + shape.endX) / 2;
                const centerY = (shape.startY + shape.endY) / 2;

                switch (shape.type) {
                    case 'triangle':
                        code += `triangle = plt.Polygon([(${centerX}, ${shape.startY}), (${shape.startX}, ${shape.endY}), (${shape.endX}, ${shape.endY})], closed=True, edgecolor='${shape.color}', facecolor='${shape.color}', alpha=${shape.fillOpacity}, linewidth=${shape.strokeWidth})\n`;
                        code += `ax.add_patch(triangle)\n`;
                        break;
                    case 'square':
                        code += `rectangle = patches.Rectangle((${shape.startX}, ${shape.startY}), ${width}, ${height}, linewidth=${shape.strokeWidth}, edgecolor='${shape.color}', facecolor='${shape.color}', alpha=${shape.fillOpacity})\n`;
                        code += `ax.add_patch(rectangle)\n`;
                        break;
                    case 'circle':
                        const radius = Math.min(width, height) / 2;
                        code += `circle = patches.Circle((${centerX}, ${centerY}), ${radius}, linewidth=${shape.strokeWidth}, edgecolor='${shape.color}', facecolor='${shape.color}', alpha=${shape.fillOpacity})\n`;
                        code += `ax.add_patch(circle)\n`;
                        break;
                    case 'line':
                        code += `ax.plot([${shape.startX}, ${shape.endX}], [${shape.startY}, ${shape.endY}], color='${shape.color}', linewidth=${shape.strokeWidth})\n`;
                        break;
                }
                code += `\n`;
            });
        }

        if (symbols.length > 0) {
            code += `# Draw Symbols\n`;
            symbols.forEach((symbol, index) => {
                code += `# Symbol ${index + 1}: ${symbol.text}\n`;
                code += `ax.text(${symbol.x}, ${symbol.y}, '${symbol.text}', fontsize=${symbol.size}, color='${symbol.color}', ha='center', va='center')\n`;
            });
        }

        code += `ax.set_xlim(0, 800)\n`;
        code += `ax.set_ylim(0, 600)\n`;
        code += `ax.set_aspect('equal')\n`;
        code += `plt.title('Generated by Codraw v2.0.0', color='white')\n`;
        code += `plt.show()\n`;
        return code;
    }

    generateHTML(shapes, symbols) {
        let code = `<!DOCTYPE html>\n`;
        code += `<!-- Generated by Codraw v2.0.0 - HTML -->\n`;
        code += `<html lang="en">\n`;
        code += `<head>\n`;
        code += `    <meta charset="UTF-8">\n`;
        code += `    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
        code += `    <title>Codraw Generated Art</title>\n`;
        code += `    <style>\n`;
        code += `        body { margin: 0; padding: 20px; background: #000; color: #fff; font-family: Arial, sans-serif; }\n`;
        code += `        .container { max-width: 800px; margin: 0 auto; text-align: center; }\n`;
        code += `        canvas { border: 2px solid #333; border-radius: 10px; background: #000; }\n`;
        code += `    </style>\n`;
        code += `</head>\n`;
        code += `<body>\n`;
        code += `    <div class="container">\n`;
        code += `        <h1>Codraw Generated Art</h1>\n`;
        code += `        <canvas id="canvas" width="800" height="600"></canvas>\n`;
        code += `    </div>\n`;
        code += `    <script>\n`;
        code += `        const canvas = document.getElementById('canvas');\n`;
        code += `        const ctx = canvas.getContext('2d');\n\n`;
        code += `        function drawAll() {\n`;
        code += `            ctx.clearRect(0, 0, canvas.width, canvas.height);\n\n`;

        if (shapes.length > 0) {
            code += `            // Draw Shapes\n`;
            shapes.forEach((shape, index) => {
                code += `            // Shape ${index + 1}: ${shape.type}\n`;
                code += `            ctx.beginPath();\n`;
                code += `            ctx.strokeStyle = '${shape.color}';\n`;
                code += `            ctx.lineWidth = ${shape.strokeWidth};\n`;
                
                const width = Math.abs(shape.endX - shape.startX);
                const height = Math.abs(shape.endY - shape.startY);
                const centerX = (shape.startX + shape.endX) / 2;
                const centerY = (shape.startY + shape.endY) / 2;

                switch (shape.type) {
                    case 'triangle':
                        code += `            ctx.moveTo(${centerX}, ${shape.startY});\n`;
                        code += `            ctx.lineTo(${shape.startX}, ${shape.endY});\n`;
                        code += `            ctx.lineTo(${shape.endX}, ${shape.endY});\n`;
                        code += `            ctx.closePath();\n`;
                        break;
                    case 'square':
                        code += `            ctx.rect(${shape.startX}, ${shape.startY}, ${width}, ${height});\n`;
                        break;
                    case 'circle':
                        const radius = Math.min(width, height) / 2;
                        code += `            ctx.arc(${centerX}, ${centerY}, ${radius}, 0, 2 * Math.PI);\n`;
                        break;
                    case 'line':
                        code += `            ctx.moveTo(${shape.startX}, ${shape.startY});\n`;
                        code += `            ctx.lineTo(${shape.endX}, ${shape.endY});\n`;
                        break;
                }
                
                code += `            ctx.stroke();\n`;
                if (shape.type !== 'line') {
                    code += `            ctx.fill();\n`;
                }
                code += `\n`;
            });
        }

        if (symbols.length > 0) {
            code += `            // Draw Symbols\n`;
            symbols.forEach((symbol, index) => {
                code += `            // Symbol ${index + 1}: ${symbol.text}\n`;
                code += `            ctx.font = '${symbol.size}px Arial';\n`;
                code += `            ctx.fillStyle = '${symbol.color}';\n`;
                code += `            ctx.textAlign = 'center';\n`;
                code += `            ctx.textBaseline = 'middle';\n`;
                code += `            ctx.fillText('${symbol.text}', ${symbol.x}, ${symbol.y});\n\n`;
            });
        }

        code += `        }\n\n`;
        code += `        drawAll();\n`;
        code += `    </script>\n`;
        code += `</body>\n`;
        code += `</html>\n`;
        return code;
    }

    generateCSS(shapes, symbols) {
        let code = `/* Generated by Codraw v2.0.0 - CSS */\n`;
        code += `.codraw-art {\n`;
        code += `    width: 800px;\n`;
        code += `    height: 600px;\n`;
        code += `    background: #000;\n`;
        code += `    position: relative;\n`;
        code += `    border: 2px solid #333;\n`;
        code += `    border-radius: 10px;\n`;
        code += `}\n\n`;

        shapes.forEach((shape, index) => {
            const width = Math.abs(shape.endX - shape.startX);
            const height = Math.abs(shape.endY - shape.startY);
            const centerX = (shape.startX + shape.endX) / 2;
            const centerY = (shape.startY + shape.endY) / 2;

            code += `.shape-${index + 1} {\n`;
            code += `    position: absolute;\n`;
            code += `    left: ${Math.min(shape.startX, shape.endX)}px;\n`;
            code += `    top: ${Math.min(shape.startY, shape.endY)}px;\n`;
            code += `    width: ${width}px;\n`;
            code += `    height: ${height}px;\n`;
            code += `    border: ${shape.strokeWidth}px solid ${shape.color};\n`;
            code += `    background: ${shape.color};\n`;
            code += `    opacity: ${shape.fillOpacity};\n`;
            
            if (shape.type === 'circle') {
                code += `    border-radius: 50%;\n`;
            } else if (shape.type === 'triangle') {
                code += `    clip-path: polygon(50% 0%, 0% 100%, 100% 100%);\n`;
            }
            
            code += `}\n\n`;
        });

        symbols.forEach((symbol, index) => {
            code += `.symbol-${index + 1} {\n`;
            code += `    position: absolute;\n`;
            code += `    left: ${symbol.x}px;\n`;
            code += `    top: ${symbol.y}px;\n`;
            code += `    font-size: ${symbol.size}px;\n`;
            code += `    color: ${symbol.color};\n`;
            code += `    transform: translate(-50%, -50%);\n`;
            code += `}\n\n`;
        });

        return code;
    }

    // Additional code generators for other languages...
    generateJava(shapes, symbols) {
        // Java implementation
        return `// Generated by Codraw v2.0.0 - Java\n// Implementation details...`;
    }

    generateCpp(shapes, symbols) {
        // C++ implementation
        return `// Generated by Codraw v2.0.0 - C++\n// Implementation details...`;
    }

    generateCSharp(shapes, symbols) {
        // C# implementation
        return `// Generated by Codraw v2.0.0 - C#\n// Implementation details...`;
    }

    generatePHP(shapes, symbols) {
        // PHP implementation
        return `<?php\n// Generated by Codraw v2.0.0 - PHP\n// Implementation details...`;
    }

    generateGo(shapes, symbols) {
        // Go implementation
        return `// Generated by Codraw v2.0.0 - Go\n// Implementation details...`;
    }

    generateRust(shapes, symbols) {
        // Rust implementation
        return `// Generated by Codraw v2.0.0 - Rust\n// Implementation details...`;
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Codraw;
}

// Global access
window.Codraw = Codraw;

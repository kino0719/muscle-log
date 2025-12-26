// ========================================
// モード管理
// ========================================
class UserManager {
    constructor() {
        this.CURRENT_MODE_KEY = 'currentMode';
        this.MODE_USER = 'user';
        this.MODE_DEVELOPER = 'dev';
    }

    // 現在のモードを取得
    getCurrentMode() {
        return localStorage.getItem(this.CURRENT_MODE_KEY) || this.MODE_USER;
    }

    // ユーザーモードに切り替え
    switchToUser() {
        localStorage.setItem(this.CURRENT_MODE_KEY, this.MODE_USER);
        console.log(`✅ ユーザーモードに切り替えました`);
    }

    // 開発者モードに切り替え
    switchToDeveloper() {
        localStorage.setItem(this.CURRENT_MODE_KEY, this.MODE_DEVELOPER);
        console.log(`✅ 開発者モードに切り替えました`);
    }

    // 開発者モードかどうかを判定
    isDeveloperMode() {
        return this.getCurrentMode() === this.MODE_DEVELOPER;
    }

    // データ保存用のIDを取得（モードに応じてdev or user）
    getUserIdForData() {
        return this.getCurrentMode();
    }
}

// ========================================
// 部位別種目マスタデータ
// ========================================
const EXERCISE_LIST = {
    '胸': [
        'ベンチプレス', 'インクラインベンチプレス', 'デクラインベンチプレス',
        'ダンベルプレス', 'インクラインダンベルプレス', 'デクラインダンベルプレス',
        'ダンベルフライ', 'インクラインダンベルフライ',
        'ペックフライ', 'ケーブルクロスオーバー',
        'ディップス', 'プッシュアップ', 'チェストプレスマシン'
    ],
    '背中': [
        'デッドリフト', 'ベントオーバーロウ', 'バーベルロウ',
        'ダンベルロウ', 'ワンハンドダンベルロウ',
        'ラットプルダウン', 'チンニング', 'プルアップ',
        'シーテッドロウ', 'ケーブルロウ', 'Tバーロウ',
        'フェイスプル', 'シュラッグ'
    ],
    '脚': [
        'スクワット', 'フロントスクワット', 'ブルガリアンスクワット',
        'レッグプレス', 'ハックスクワット',
        'レッグエクステンション', 'レッグカール',
        'ルーマニアンデッドリフト', 'スティッフレッグドデッドリフト',
        'ランジ', 'レッグレイズ', 'カーフレイズ',
        'レッグプレスカーフ', 'シーテッドカーフレイズ'
    ],
    '肩': [
        'ショルダープレス', 'バーベルショルダープレス', 'ダンベルショルダープレス',
        'アーノルドプレス', 'フロントレイズ', 'サイドレイズ',
        'リアレイズ', 'ケーブルサイドレイズ', 'アップライトロウ',
        'フェイスプル', 'ショルダープレスマシン'
    ],
    '腕': [
        'バーベルカール', 'ダンベルカール', 'ハンマーカール',
        'コンセントレーションカール', 'プリチャーカール',
        'ケーブルカール', 'インクラインダンベルカール',
        'トライセプスエクステンション', 'フレンチプレス',
        'ライイングトライセプスエクステンション', 'トライセプスプレスダウン',
        'キックバック', 'ディップス', 'クローズグリップベンチプレス'
    ],
    '腹筋': [
        'クランチ', 'シットアップ', 'レッグレイズ',
        'ハンギングレッグレイズ', 'プランク', 'サイドプランク',
        'ロシアンツイスト', 'マウンテンクライマー',
        'バイシクルクランチ', 'アブローラー', 'ケーブルクランチ'
    ],
    '全身': [
        'クリーン', 'スナッチ', 'クリーン&ジャーク',
        'スラスター', 'バーピー', 'ケトルベルスイング',
        'ファーマーズウォーク', 'バトルロープ'
    ]
};

// ダンベル種目かどうかを判定
function isDumbbellExercise(exerciseName) {
    const dumbbellKeywords = [
        'ダンベル', 'ハンマーカール', 'コンセントレーションカール',
        'キックバック', 'アーノルドプレス'
    ];
    return dumbbellKeywords.some(keyword => exerciseName.includes(keyword));
}

// ========================================
// IndexedDB Database Manager
// ========================================
class DatabaseManager {
    constructor() {
        this.dbName = 'TrainingAppDB';
        this.version = 5; // バージョンアップ（usersテーブル削除）
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                const oldVersion = event.oldVersion;

                console.log('DB upgrade from version', oldVersion, 'to', this.version);

                // 旧バージョンのストアを削除（バージョン3より前の場合）
                if (oldVersion < 3) {
                    if (db.objectStoreNames.contains('trainings')) {
                        db.deleteObjectStore('trainings');
                    }
                    if (db.objectStoreNames.contains('muscleGroups')) {
                        db.deleteObjectStore('muscleGroups');
                    }
                    if (db.objectStoreNames.contains('exercises')) {
                        db.deleteObjectStore('exercises');
                    }
                }

                // trainingsストア
                if (!db.objectStoreNames.contains('trainings')) {
                    const trainingsStore = db.createObjectStore('trainings', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    trainingsStore.createIndex('date', 'date', { unique: false });
                    trainingsStore.createIndex('exerciseName', 'exerciseName', { unique: false });
                    trainingsStore.createIndex('muscleGroup', 'muscleGroup', { unique: false });
                    trainingsStore.createIndex('dateExerciseSet', ['date', 'exerciseName', 'setNumber'], { unique: false });
                    trainingsStore.createIndex('userId', 'userId', { unique: false }); // ユーザーIDインデックス追加
                }

                // muscleGroupsストア（部位マスタ）
                if (!db.objectStoreNames.contains('muscleGroups')) {
                    const muscleGroupsStore = db.createObjectStore('muscleGroups', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    muscleGroupsStore.createIndex('name', 'name', { unique: true });
                    muscleGroupsStore.createIndex('order', 'order', { unique: false });
                }

                // exercisesストア（種目マスタ）
                if (!db.objectStoreNames.contains('exercises')) {
                    const exercisesStore = db.createObjectStore('exercises', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    exercisesStore.createIndex('muscleGroup', 'muscleGroup', { unique: false });
                    exercisesStore.createIndex('name', 'name', { unique: false });
                }

                // bodyDataストア
                if (!db.objectStoreNames.contains('bodyData')) {
                    const bodyDataStore = db.createObjectStore('bodyData', { 
                        keyPath: 'id',
                        autoIncrement: true 
                    });
                    bodyDataStore.createIndex('userId', 'userId', { unique: false }); // ユーザーIDインデックス追加
                    bodyDataStore.createIndex('date', 'date', { unique: false });
                }

                // submissionsストア
                if (!db.objectStoreNames.contains('submissions')) {
                    const submissionsStore = db.createObjectStore('submissions', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    submissionsStore.createIndex('date', 'date', { unique: false });
                    submissionsStore.createIndex('userId', 'userId', { unique: false }); // ユーザーIDインデックス追加
                }

                // settingsストア
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'settingKey' });
                }

                // バージョン5でusersストアを削除（ユーザー管理廃止）
                if (oldVersion < 5 && db.objectStoreNames.contains('users')) {
                    db.deleteObjectStore('users');
                    console.log('✅ usersストアを削除しました（ユーザー管理廃止）');
                }
            };
        });
    }

    async addTraining(training) {
        return this._performTransaction('trainings', 'readwrite', (store) => {
            return store.add(training);
        });
    }

    async getAllTrainings() {
        return this._performTransaction('trainings', 'readonly', (store) => {
            return store.getAll();
        });
    }

    // ユーザーIDでフィルタリング
    async getTrainingsByUser(userId) {
        const all = await this.getAllTrainings();
        return all.filter(t => t.userId === userId);
    }

    async getTraining(id) {
        return this._performTransaction('trainings', 'readonly', (store) => {
            return store.get(id);
        });
    }

    async updateTraining(training) {
        return this._performTransaction('trainings', 'readwrite', (store) => {
            return store.put(training);
        });
    }

    async deleteTraining(id) {
        return this._performTransaction('trainings', 'readwrite', (store) => {
            return store.delete(id);
        });
    }

    async getTrainingsByExercise(exerciseName) {
        return this._performTransaction('trainings', 'readonly', (store) => {
            const index = store.index('exerciseName');
            return index.getAll(exerciseName);
        });
    }

    async getTrainingsByDateAndExercise(date, exerciseName) {
        const allTrainings = await this.getAllTrainings();
        return allTrainings.filter(t => t.date === date && t.exerciseName === exerciseName);
    }

    async saveBodyData(data) {
        return this._performTransaction('bodyData', 'readwrite', (store) => {
            return store.put(data);
        });
    }

    async addBodyData(data) {
        // IDが設定されていない場合のみ生成
        if (!data.id) {
            data.id = Date.now();
        }
        return this._performTransaction('bodyData', 'readwrite', (store) => {
            return store.add(data);
        });
    }

    async getAllBodyData() {
        return this._performTransaction('bodyData', 'readonly', (store) => {
            return store.getAll();
        });
    }

    // ユーザーIDでフィルタリング
    async getBodyDataByUser(userId) {
        const all = await this.getAllBodyData();
        return all.filter(d => d.userId === userId);
    }

    async getLatestBodyData() {
        return this.getAllBodyData().then(data => {
            if (data.length === 0) return null;
            return data.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
        });
    }

    async deleteBodyData(id) {
        return this._performTransaction('bodyData', 'readwrite', (store) => {
            return store.delete(id);
        });
    }

    async addSubmission(submission) {
        return this._performTransaction('submissions', 'readwrite', (store) => {
            return store.add(submission);
        });
    }

    async getLatestSubmissions(limit = 3) {
        return this._performTransaction('submissions', 'readonly', (store) => {
            return store.getAll();
        }).then(data => {
            return data.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
        });
    }

    // ユーザーIDでフィルタリング
    async getSubmissionsByUser(userId, limit = 3) {
        const all = await this._performTransaction('submissions', 'readonly', (store) => {
            return store.getAll();
        });
        return all
            .filter(s => s.userId === userId)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    }

    async deleteSubmission(id) {
        return this._performTransaction('submissions', 'readwrite', (store) => {
            return store.delete(id);
        });
    }

    async getSetting(key) {
        return this._performTransaction('settings', 'readonly', (store) => {
            return store.get(key);
        }).then(data => data ? data.value : null);
    }

    async setSetting(key, value) {
        return this._performTransaction('settings', 'readwrite', (store) => {
            return store.put({ settingKey: key, value });
        });
    }

    // 部位マスタ操作
    async getAllMuscleGroups() {
        return this._performTransaction('muscleGroups', 'readonly', (store) => {
            return store.getAll();
        }).then(data => data.sort((a, b) => a.order - b.order));
    }

    async addMuscleGroup(name, order) {
        return this._performTransaction('muscleGroups', 'readwrite', (store) => {
            return store.add({ name, order });
        });
    }

    async deleteMuscleGroup(id) {
        return this._performTransaction('muscleGroups', 'readwrite', (store) => {
            return store.delete(id);
        });
    }

    async getMuscleGroupByName(name) {
        return this._performTransaction('muscleGroups', 'readonly', (store) => {
            const index = store.index('name');
            return index.get(name);
        });
    }

    // 種目マスタ操作
    async getAllExercises() {
        return this._performTransaction('exercises', 'readonly', (store) => {
            return store.getAll();
        });
    }

    async getExercisesByMuscleGroup(muscleGroup) {
        return this._performTransaction('exercises', 'readonly', (store) => {
            const index = store.index('muscleGroup');
            return index.getAll(muscleGroup);
        });
    }

    async addExercise(muscleGroup, name) {
        return this._performTransaction('exercises', 'readwrite', (store) => {
            return store.add({ muscleGroup, name });
        });
    }

    async deleteExercise(id) {
        return this._performTransaction('exercises', 'readwrite', (store) => {
            return store.delete(id);
        });
    }

    async clearAllData() {
        const stores = ['trainings', 'bodyData', 'submissions', 'settings'];
        for (const storeName of stores) {
            await this._performTransaction(storeName, 'readwrite', (store) => {
                return store.clear();
            });
        }
    }

    async clearMasterData() {
        const stores = ['muscleGroups', 'exercises'];
        for (const storeName of stores) {
            await this._performTransaction(storeName, 'readwrite', (store) => {
                return store.clear();
            });
        }
    }

    _performTransaction(storeName, mode, operation) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], mode);
            const store = transaction.objectStore(storeName);
            const request = operation(store);

            if (request) {
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            } else {
                transaction.oncomplete = () => resolve();
                transaction.onerror = () => reject(transaction.error);
            }
        });
    }
}

// ========================================
// Application Class
// ========================================
class TrainingApp {
    constructor() {
        this.db = new DatabaseManager();
        this.userManager = new UserManager(); // ユーザー管理追加
        this.currentTab = 'record';
        this.currentRecord = null;
        this.currentExercise = null;
        this.currentSetNumber = 1;
        this.darkMode = false;
        this.eventListenersSetup = false; // イベントリスナーの重複登録を防ぐ
    }

    async init() {
        try {
            console.log('🚀 アプリ初期化開始...');
            
            console.log('📦 IndexedDB初期化中...');
            await this.db.init();
            console.log('✅ IndexedDB初期化完了');
            
            // ユーザーモードを初期値（user）に設定（初回起動時のみ）
            if (!localStorage.getItem('currentMode')) {
                this.userManager.switchToUser();
                console.log('✅ 初回起動: ユーザーモードに設定');
            }
            
            const isDeveloper = this.userManager.isDeveloperMode();
            console.log(`👤 現在のモード: ${isDeveloper ? '開発者モード' : 'ユーザーモード'}`);
            
            console.log('⚙️ 設定読み込み中...');
            await this.loadSettings();
            console.log('✅ 設定読み込み完了');
            
            // UI更新（開発者モード専用機能の表示/非表示）
            this.updateUserModeUI();
            
            // マスタデータの初期化チェック
            console.log('🔍 マスタデータ確認中...');
            const muscleGroups = await this.db.getAllMuscleGroups();
            console.log('📊 部位データ数:', muscleGroups.length);
            
            if (muscleGroups.length === 0) {
                console.log('📝 初期マスタデータ投入中...');
                await this.initDefaultMasterData();
                console.log('✅ 初期マスタデータ投入完了');
            }
            
            console.log('🎯 イベントリスナー登録中...');
            this.setupEventListeners();
            console.log('✅ イベントリスナー登録完了');
            
            console.log('📅 日付初期化中...');
            this.setTodayDate();
            console.log('✅ 日付初期化完了');
            
            // 部位と種目のドロップダウンを初期化
            console.log('📋 ドロップダウン初期化中...');
            await this.loadMuscleGroupsDropdown();
            await this.loadExercisesDropdown();
            console.log('✅ ドロップダウン初期化完了');
            
            console.log('📝 今日の記録読み込み中...');
            await this.loadTodayRecords();
            console.log('✅ 今日の記録読み込み完了');
            
            console.log('📜 記録一覧読み込み中...');
            await this.loadRecordsList();
            console.log('✅ 記録一覧読み込み完了');
            
            console.log('📏 身体データ読み込み中...');
            await this.loadBodyData();
            console.log('✅ 身体データ読み込み完了');
            
            console.log('📨 送信履歴読み込み中...');
            await this.loadSubmissionHistory();
            console.log('✅ 送信履歴読み込み完了');
            
            console.log('💎 Gem URL読み込み中...');
            await this.loadGemUrl();
            console.log('✅ Gem URL読み込み完了');
            
            console.log('🔧 Service Worker登録中...');
            this.registerServiceWorker();
            
            console.log('🎉 アプリ初期化完了！');
        } catch (error) {
            console.error('❌ 初期化エラー:', error);
            console.error('📍 エラー発生箇所:', error.stack);
            this.showToast('アプリの初期化に失敗しました: ' + error.message);
        }
    }

    async loadSettings() {
        this.darkMode = await this.db.getSetting('darkMode') || false;
        if (this.darkMode) {
            document.body.classList.add('dark-mode');
        }
    }

    updateUserModeUI() {
        const isDeveloper = this.userManager.isDeveloperMode();
        const modeDisplay = document.getElementById('currentModeDisplay');
        const developerTools = document.getElementById('developerTools');
        
        if (modeDisplay) {
            if (isDeveloper) {
                modeDisplay.textContent = '開発者';
                modeDisplay.classList.add('developer');
            } else {
                modeDisplay.textContent = 'ユーザー';
                modeDisplay.classList.remove('developer');
            }
        }
        
        // 開発者ツールの表示/非表示
        if (developerTools) {
            developerTools.style.display = isDeveloper ? 'block' : 'none';
        }
        
        console.log(`✅ モード表示更新: ${isDeveloper ? '開発者モード' : 'ユーザーモード'}`);
    }

    setupEventListeners() {
        // イベントリスナーが既に登録されている場合はスキップ
        if (this.eventListenersSetup) {
            console.log('⚠️ イベントリスナーは既に登録済み - スキップ');
            return;
        }
        
        console.log('🎯 イベントリスナー登録開始...');
        
        // 安全にイベントリスナーを追加するヘルパー関数
        const safeAddEventListener = (id, event, handler) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener(event, handler);
                console.log(`✓ ${id} のイベントリスナー登録成功`);
            } else {
                console.warn(`⚠️ 要素が見つかりません: ${id}`);
            }
        };

        // タブ切り替え
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // ダークモード切り替え
        safeAddEventListener('darkModeToggle', 'click', () => this.toggleDarkMode());

        // 部位選択で種目リストを更新
        safeAddEventListener('muscleGroup', 'change', () => this.updateExerciseList());

        // 種目選択で前回記録を表示
        safeAddEventListener('exerciseName', 'change', () => this.loadCurrentExerciseData());

        // トレーニング記録フォーム
        safeAddEventListener('recordForm', 'submit', (e) => this.handleRecordSubmit(e));

        // 重量・回数の入力でセット負荷量を計算
        ['weight', 'reps'].forEach(id => {
            safeAddEventListener(id, 'input', () => this.updateSetLoad());
        });

        // 検索・フィルター
        safeAddEventListener('searchInput', 'input', () => this.loadRecordsList());
        safeAddEventListener('filterDateFrom', 'change', () => this.loadRecordsList());
        safeAddEventListener('filterDateTo', 'change', () => this.loadRecordsList());
        safeAddEventListener('filterMuscleGroup', 'change', () => this.loadRecordsList());

        // Gemini連携
        safeAddEventListener('saveGemUrlBtn', 'click', () => this.saveGemUrl());
        safeAddEventListener('generateDailyReportBtn', 'click', () => this.generateDailyReport());
        safeAddEventListener('generateAnalysisReportBtn', 'click', () => this.generateAnalysisReport());
        safeAddEventListener('copyReportBtn', 'click', () => this.copyReport());
        safeAddEventListener('openGeminiBtn', 'click', () => this.openGemini());

        // 身体データ
        safeAddEventListener('bodyDataForm', 'submit', (e) => this.saveBodyData(e));

        // データ管理
        safeAddEventListener('exportDataBtn', 'click', () => this.exportData());
        safeAddEventListener('importDataBtn', 'click', () => {
            const importFileInput = document.getElementById('importFileInput');
            if (importFileInput) importFileInput.click();
        });
        safeAddEventListener('importFileInput', 'change', (e) => this.importData(e));

        // レコード詳細モーダル
        safeAddEventListener('closeRecordDetailModal', 'click', () => this.closeRecordDetailModal());
        safeAddEventListener('editRecordForm', 'submit', (e) => this.handleEditRecordSubmit(e));
        safeAddEventListener('deleteRecordBtn', 'click', () => this.confirmDeleteRecord());
        
        // 編集モーダルの部位選択
        safeAddEventListener('editMuscleGroup', 'change', () => this.updateEditExerciseList());
        
        // マスタ管理
        safeAddEventListener('addMuscleGroupBtn', 'click', () => this.addMuscleGroup());
        safeAddEventListener('exerciseMuscleGroup', 'change', () => this.loadExercisesList());
        safeAddEventListener('addExerciseBtn', 'click', () => this.addExercise());
        
        // モード切り替え
        safeAddEventListener('switchToUserBtn', 'click', () => this.switchToUserMode());
        safeAddEventListener('switchToDeveloperBtn', 'click', () => this.switchToDeveloperMode());
        
        // 開発者ツール
        safeAddEventListener('seedSampleDataBtn', 'click', () => this.seedTrainingData());
        safeAddEventListener('deleteSampleDataBtn', 'click', () => this.deleteSampleData());
        
        this.eventListenersSetup = true;
        console.log('✅ イベントリスナー登録完了');
    }

    // ========================================
    // タブ管理
    // ========================================
    switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(`tab-${tabName}`).classList.add('active');

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.nav-btn[data-tab="${tabName}"]`).classList.add('active');

        this.currentTab = tabName;

        if (tabName === 'list') {
            this.loadRecordsList();
            this.updateStatistics();
        } else if (tabName === 'settings') {
            this.loadSubmissionHistory();
        } else if (tabName === 'master') {
            // マスタタブを開いた時に必ず再初期化
            this.loadMasterManagement();
        }
    }

    async toggleDarkMode() {
        this.darkMode = !this.darkMode;
        document.body.classList.toggle('dark-mode');
        await this.db.setSetting('darkMode', this.darkMode);
        
        const icon = document.querySelector('#darkModeToggle .icon');
        icon.textContent = this.darkMode ? '☀️' : '🌙';
    }

    // ========================================
    // モード管理
    // ========================================
    updateUserModeUI() {
        const isDeveloper = this.userManager.isDeveloperMode();
        const currentMode = isDeveloper ? '開発者モード' : 'ユーザーモード';
        
        // 現在のモード表示を更新
        const currentModeDisplay = document.getElementById('currentModeDisplay');
        if (currentModeDisplay) {
            currentModeDisplay.textContent = currentMode;
        }
        
        // 開発者ツールの表示/非表示
        const developerTools = document.getElementById('developerTools');
        if (developerTools) {
            developerTools.style.display = isDeveloper ? 'block' : 'none';
        }
        
        console.log(`✅ UIを更新しました: ${currentMode}`);
    }

    async switchToUserMode() {
        const confirmed = await this.showConfirmDialog(
            'ユーザーモードに切り替えますか？',
            'ユーザーモードに切り替えると、ユーザーのデータのみが表示されます。'
        );
        
        if (confirmed) {
            this.userManager.switchToUser();
            this.updateUserModeUI();
            await this.reloadAllData();
            this.showToast('ユーザーモードに切り替えました');
        }
    }

    async switchToDeveloperMode() {
        const confirmed = await this.showConfirmDialog(
            '開発者モードに切り替えますか？',
            '開発者モードに切り替えると、開発者用データとサンプルデータ投入機能が利用可能になります。'
        );
        
        if (confirmed) {
            this.userManager.switchToDeveloper();
            this.updateUserModeUI();
            await this.reloadAllData();
            this.showToast('開発者モードに切り替えました');
        }
    }



    async reloadAllData() {
        console.log('🔄 全データを再読み込み中...');
        await this.loadTodayRecords();
        await this.loadRecordsList();
        await this.updateStatistics();
        await this.loadBodyData();
        await this.loadSubmissionHistory();
        console.log('✅ 全データの再読み込み完了');
    }

    // ========================================
    // トレーニング記録
    // ========================================
    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        
        // 記録画面の日付
        document.getElementById('recordDate').value = today;
        
        // 一覧画面の期間フィルター
        document.getElementById('filterDateFrom').value = today;
        document.getElementById('filterDateTo').value = today;
        
        // 連携画面の傾向分析期間
        document.getElementById('analysisDateFrom').value = today;
        document.getElementById('analysisDateTo').value = today;
    }

    updateWeightLabel() {
        const exerciseName = document.getElementById('exerciseName').value;
        const weightLabel = document.getElementById('weightLabel');
        const weightHelp = document.getElementById('weightHelp');
        
        if (isDumbbellExercise(exerciseName)) {
            weightLabel.textContent = '重量 (kg) - 片手';
            weightHelp.textContent = '※ ダンベル1個あたりの重量を入力';
            weightHelp.style.display = 'block';
        } else {
            weightLabel.textContent = '重量 (kg)';
            weightHelp.style.display = 'none';
        }
    }

    updateSetLoad() {
        const weight = parseFloat(document.getElementById('weight').value) || 0;
        const reps = parseInt(document.getElementById('reps').value) || 0;
        const exerciseName = document.getElementById('exerciseName').value;
        const isDumbbell = isDumbbellExercise(exerciseName);
        
        // ダンベル種目の場合は両手分（×2）を計算
        const totalWeight = isDumbbell ? weight * 2 : weight;
        const setLoad = totalWeight * reps;
        
        const weightNote = isDumbbell ? ' (両手分)' : '';
        document.getElementById('setLoadDisplay').innerHTML = 
            `このセットの負荷量: <strong>${setLoad.toLocaleString()} kg${weightNote}</strong>`;
    }

    async loadCurrentExerciseData() {
        const date = document.getElementById('recordDate').value;
        const exerciseName = document.getElementById('exerciseName').value;
        
        if (!date || !exerciseName) {
            this.currentExercise = null;
            this.currentSetNumber = 1;
            document.getElementById('setNumber').value = 1;
            document.getElementById('previousRecord').innerHTML = '';
            this.updateWeightLabel();
            return;
        }
        
        // 重量ラベルを更新
        this.updateWeightLabel();

        // 今日の同じ種目の記録を取得
        const todayRecords = await this.db.getTrainingsByDateAndExercise(date, exerciseName);
        
        if (todayRecords.length === 0) {
            // 今日はまだ記録がない場合、前回の記録を表示
            this.currentSetNumber = 1;
            this.currentExercise = exerciseName;
            document.getElementById('setNumber').value = 1;
            await this.showPreviousRecord();
        } else {
            // 今日すでに記録がある場合、次のセット番号を設定
            const maxSet = Math.max(...todayRecords.map(r => r.setNumber));
            this.currentSetNumber = maxSet + 1;
            this.currentExercise = exerciseName;
            document.getElementById('setNumber').value = this.currentSetNumber;
            
            // 前回のセットの情報を表示
            const lastSet = todayRecords.find(r => r.setNumber === maxSet);
            if (lastSet) {
                document.getElementById('previousRecord').innerHTML = `
                    <strong>前回のセット (第${maxSet}セット):</strong><br>
                    ${lastSet.weight}kg × ${lastSet.reps}回 = ${(lastSet.weight * lastSet.reps).toLocaleString()}kg
                `;
            }
        }
    }

    async showPreviousRecord() {
        const exerciseName = document.getElementById('exerciseName').value;
        if (!exerciseName) {
            document.getElementById('previousRecord').innerHTML = '';
            return;
        }

        const records = await this.db.getTrainingsByExercise(exerciseName);
        const today = document.getElementById('recordDate').value;
        
        // 今日より前の記録のみを取得
        const previousRecords = records.filter(r => r.date < today);
        
        if (previousRecords.length === 0) {
            document.getElementById('previousRecord').innerHTML = '';
            return;
        }

        // 最新の日付の記録を取得
        previousRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
        const latestDate = previousRecords[0].date;
        const latestDateRecords = previousRecords.filter(r => r.date === latestDate);
        
        let html = `<strong>前回の記録 (${latestDate}):</strong><br>`;
        latestDateRecords.forEach(record => {
            html += `第${record.setNumber}セット: ${record.weight}kg × ${record.reps}回<br>`;
        });
        
        document.getElementById('previousRecord').innerHTML = html;
    }

    async handleRecordSubmit(e) {
        e.preventDefault();

        const setNumber = parseInt(document.getElementById('setNumber').value);

        const training = {
            date: document.getElementById('recordDate').value,
            muscleGroup: document.getElementById('muscleGroup').value,
            exerciseName: document.getElementById('exerciseName').value,
            setNumber: setNumber,
            weight: parseFloat(document.getElementById('weight').value),
            reps: parseInt(document.getElementById('reps').value),
            memo: document.getElementById('memo').value.trim(),
            userId: this.userManager.getUserIdForData() // ユーザーIDを追加
        };

        try {
            await this.db.addTraining(training);
            this.showToast('記録を追加しました! 💪');
            
            // 次のセットへ
            this.currentSetNumber = setNumber + 1;
            document.getElementById('setNumber').value = this.currentSetNumber;
            
            // 重量と回数は保持、メモのみクリア
            document.getElementById('memo').value = '';
            document.getElementById('setLoadDisplay').innerHTML = 
                `このセットの負荷量: <strong>${(training.weight * training.reps).toLocaleString()} kg</strong>`;
            
            // 前回記録を更新
            document.getElementById('previousRecord').innerHTML = `
                <strong>前回のセット (第${training.setNumber}セット):</strong><br>
                ${training.weight}kg × ${training.reps}回 = ${(training.weight * training.reps).toLocaleString()}kg
            `;
            
            // 今日の記録を更新
            await this.loadTodayRecords();
            
        } catch (error) {
            console.error('記録追加エラー:', error);
            this.showToast('記録の追加に失敗しました');
        }
    }

    async loadTodayRecords() {
        const today = new Date().toISOString().split('T')[0];
        const userId = this.userManager.getUserIdForData();
        const allRecords = await this.db.getTrainingsByUser(userId);
        const todayRecords = allRecords.filter(r => r.date === today);
        
        const container = document.getElementById('todayRecords');
        
        if (todayRecords.length === 0) {
            container.innerHTML = '<p class="text-muted">まだ今日の記録がありません</p>';
            return;
        }

        // セット番号順にソート（種目名、セット番号でソート）
        todayRecords.sort((a, b) => {
            if (a.exerciseName !== b.exerciseName) {
                return a.exerciseName.localeCompare(b.exerciseName);
            }
            return a.setNumber - b.setNumber;
        });

        // 1セット = 1カードで表示
        container.innerHTML = todayRecords.map((record) => {
            const isDumbbell = isDumbbellExercise(record.exerciseName);
            const weightUnit = isDumbbell ? 'kg (片手)' : 'kg';
            const totalWeight = isDumbbell ? record.weight * 2 : record.weight;
            const setLoad = totalWeight * record.reps;
            
            return `
                <div class="record-card" style="cursor: pointer; transition: transform 0.2s;" 
                     onclick="app.openRecordDetail(${record.id})"
                     onmouseover="this.style.transform='translateY(-2px)'" 
                     onmouseout="this.style.transform='translateY(0)'">
                    <div class="record-header">
                        <span class="record-exercise-name">${record.exerciseName} - 第${record.setNumber}セット</span>
                        <span class="record-date">${record.muscleGroup}</span>
                    </div>
                    <div class="record-details" style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0;">
                        <div style="font-size: 16px; font-weight: 600;">
                            ${record.weight}${weightUnit} × ${record.reps}回
                        </div>
                        <div style="font-size: 14px; color: var(--color-text-secondary);">
                            負荷量: ${setLoad.toLocaleString()}kg
                        </div>
                    </div>
                    ${record.memo ? `<div style="padding: 8px 0; font-size: 14px; color: var(--color-text-secondary); border-top: 1px solid var(--color-border);">📝 ${record.memo}</div>` : ''}
                </div>
            `;
        }).join('');
    }

    // ========================================
    // 記録一覧・統計
    // ========================================
    async loadRecordsList() {
        const searchQuery = document.getElementById('searchInput').value.toLowerCase();
        const filterDateFrom = document.getElementById('filterDateFrom').value;
        const filterDateTo = document.getElementById('filterDateTo').value;
        const filterMuscleGroup = document.getElementById('filterMuscleGroup').value;
        
        const userId = this.userManager.getUserIdForData();
        let records = await this.db.getTrainingsByUser(userId);
        
        // 検索フィルター
        if (searchQuery) {
            records = records.filter(r => 
                r.exerciseName.toLowerCase().includes(searchQuery)
            );
        }

        // 期間フィルター
        if (filterDateFrom) {
            records = records.filter(r => r.date >= filterDateFrom);
        }
        if (filterDateTo) {
            records = records.filter(r => r.date <= filterDateTo);
        }

        // 部位フィルター
        if (filterMuscleGroup !== 'all') {
            records = records.filter(r => r.muscleGroup === filterMuscleGroup);
        }

        // 日付順でソート(新しい順)
        records.sort((a, b) => {
            const dateCompare = new Date(b.date) - new Date(a.date);
            if (dateCompare !== 0) return dateCompare;
            if (a.exerciseName !== b.exerciseName) return a.exerciseName.localeCompare(b.exerciseName);
            return a.setNumber - b.setNumber;
        });

        const container = document.getElementById('recordsList');
        
        if (records.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <p>記録が見つかりませんでした</p>
                </div>
            `;
            return;
        }

        // 日付と種目ごとにグループ化
        const groupedRecords = {};
        records.forEach(record => {
            const key = `${record.date}_${record.exerciseName}`;
            if (!groupedRecords[key]) {
                groupedRecords[key] = {
                    date: record.date,
                    muscleGroup: record.muscleGroup,
                    exerciseName: record.exerciseName,
                    sets: []
                };
            }
            groupedRecords[key].sets.push(record);
        });

        container.innerHTML = Object.values(groupedRecords).map(group => {
            group.sets.sort((a, b) => a.setNumber - b.setNumber);
            const isDumbbell = isDumbbellExercise(group.exerciseName);
            const totalLoad = group.sets.reduce((sum, set) => {
                const weight = isDumbbell ? set.weight * 2 : set.weight;
                return sum + (weight * set.reps);
            }, 0);
            
            const weightUnit = isDumbbell ? 'kg (片手)' : 'kg';
            
            return `
                <div class="record-card">
                    <div class="record-header">
                        <span class="record-exercise-name">${group.exerciseName}</span>
                        <span class="record-date">${group.date}</span>
                    </div>
                    <div class="record-details" style="display: flex; flex-direction: column; gap: 4px;">
                        ${group.sets.map(set => `
                            <div style="padding: 4px; background: var(--color-bg); border-radius: 4px; cursor: pointer;" onclick="app.openRecordDetail(${set.id})">
                                第${set.setNumber}セット: ${set.weight}${weightUnit} × ${set.reps}回
                            </div>
                        `).join('')}
                    </div>
                    <div class="record-total-load">
                        <span class="record-detail-label">部位:</span> ${group.muscleGroup} | 
                        <span class="record-detail-label">合計負荷量:</span> ${totalLoad.toLocaleString()}kg (${group.sets.length}セット)
                    </div>
                </div>
            `;
        }).join('');
    }

    async updateStatistics() {
        try {
            const userId = this.userManager.getUserIdForData();
            const records = await this.db.getTrainingsByUser(userId);
            
            // 要素の存在確認
            const stats7days = document.getElementById('stats7days');
            const stats30days = document.getElementById('stats30days');
            const statsTotalLoad = document.getElementById('statsTotalLoad');
            const statsTopExercise = document.getElementById('statsTopExercise');
            
            if (!stats7days || !stats30days || !statsTotalLoad || !statsTopExercise) {
                console.warn('統計表示要素が見つかりません。スキップします。');
                return;
            }
            
            if (records.length === 0) {
                stats7days.textContent = '0日';
                stats30days.textContent = '0回';
                statsTotalLoad.textContent = '0kg';
                statsTopExercise.textContent = '-';
                return;
            }

            const now = new Date();
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

            // 過去7日間のトレーニング日数
            const last7DaysDates = new Set(records
                .filter(r => new Date(r.date) >= sevenDaysAgo)
                .map(r => r.date)
            );

            // 過去30日間のトレーニング回数（セット数）
            const last30DaysRecords = records.filter(r => new Date(r.date) >= thirtyDaysAgo);

            // 過去30日間の総負荷量（ダンベル種目は両手分で計算）
            const totalLoad30Days = last30DaysRecords.reduce((sum, r) => {
                const isDumbbell = isDumbbellExercise(r.exerciseName);
                const weight = isDumbbell ? r.weight * 2 : r.weight;
                return sum + (weight * r.reps);
            }, 0);

            // 最も実施回数が多い種目（過去30日間）
            const exerciseCount = {};
            last30DaysRecords.forEach(r => {
                exerciseCount[r.exerciseName] = (exerciseCount[r.exerciseName] || 0) + 1;
            });
            
            let topExercise = '-';
            if (Object.keys(exerciseCount).length > 0) {
                const sortedExercises = Object.entries(exerciseCount).sort((a, b) => b[1] - a[1]);
                topExercise = `${sortedExercises[0][0]} (${sortedExercises[0][1]}回)`;
            }

            stats7days.textContent = `${last7DaysDates.size}日`;
            stats30days.textContent = `${last30DaysRecords.length}回`;
            statsTotalLoad.textContent = `${totalLoad30Days.toLocaleString()}kg`;
            statsTopExercise.textContent = topExercise;

            // BIG3のMAX重量を計算
            const big3Exercises = {
                'ベンチプレス': 'statsBenchMax',
                'スクワット': 'statsSquatMax',
                'デッドリフト': 'statsDeadliftMax'
            };

            let big3Total = 0;
            let big3Count = 0;

            Object.keys(big3Exercises).forEach(exerciseName => {
                const elementId = big3Exercises[exerciseName];
                const element = document.getElementById(elementId);
                
                if (element) {
                    // 全期間から該当種目のMAX重量を取得
                    const exerciseRecords = records.filter(r => r.exerciseName === exerciseName);
                    
                    if (exerciseRecords.length > 0) {
                        const maxWeight = Math.max(...exerciseRecords.map(r => r.weight));
                        element.textContent = `${maxWeight}kg`;
                        big3Total += maxWeight;
                        big3Count++;
                    } else {
                        element.textContent = '-';
                    }
                }
            });

            // BIG3トータルを表示
            const statsBig3Total = document.getElementById('statsBig3Total');
            if (statsBig3Total) {
                if (big3Count === 3) {
                    statsBig3Total.textContent = `${big3Total}kg`;
                } else if (big3Count > 0) {
                    statsBig3Total.textContent = `${big3Total}kg*`;
                } else {
                    statsBig3Total.textContent = '-';
                }
            }

        } catch (error) {
            console.error('統計情報の更新エラー:', error);
        }
    }

    // ========================================
    // レコード詳細・編集・削除
    // ========================================
    async openRecordDetail(id) {
        const record = await this.db.getTraining(id);
        if (!record) return;

        this.currentRecord = record;

        document.getElementById('editRecordId').value = record.id;
        document.getElementById('editDate').value = record.date;
        document.getElementById('editMuscleGroup').value = record.muscleGroup;
        
        // 種目リストを更新してから値を設定
        this.updateEditExerciseList();
        document.getElementById('editExerciseName').value = record.exerciseName;
        
        document.getElementById('editSetNumber').value = record.setNumber;
        document.getElementById('editWeight').value = record.weight;
        document.getElementById('editReps').value = record.reps;
        document.getElementById('editMemo').value = record.memo || '';

        // 編集フォームの重量ラベルを更新
        const isDumbbell = isDumbbellExercise(record.exerciseName);
        const editWeightLabel = document.getElementById('editWeightLabel');
        const editWeightHelp = document.getElementById('editWeightHelp');
        if (isDumbbell) {
            editWeightLabel.textContent = '重量 (kg) - 片手';
            editWeightHelp.textContent = '※ ダンベル1個あたりの重量を入力';
            editWeightHelp.style.display = 'block';
        } else {
            editWeightLabel.textContent = '重量 (kg)';
            editWeightHelp.style.display = 'none';
        }

        document.getElementById('recordDetailModal').classList.remove('hidden');
    }

    closeRecordDetailModal() {
        document.getElementById('recordDetailModal').classList.add('hidden');
        this.currentRecord = null;
    }

    async handleEditRecordSubmit(e) {
        e.preventDefault();

        const training = {
            id: parseInt(document.getElementById('editRecordId').value),
            date: document.getElementById('editDate').value,
            muscleGroup: document.getElementById('editMuscleGroup').value,
            exerciseName: document.getElementById('editExerciseName').value,
            setNumber: parseInt(document.getElementById('editSetNumber').value),
            weight: parseFloat(document.getElementById('editWeight').value),
            reps: parseInt(document.getElementById('editReps').value),
            memo: document.getElementById('editMemo').value.trim()
        };

        try {
            await this.db.updateTraining(training);
            this.showToast('記録を更新しました');
            this.closeRecordDetailModal();
            await this.loadRecordsList();
            await this.loadTodayRecords();
            await this.updateStatistics();
        } catch (error) {
            console.error('記録更新エラー:', error);
            this.showToast('記録の更新に失敗しました');
        }
    }

    confirmDeleteRecord() {
        this.showConfirmDialog(
            '記録を削除',
            'この記録を削除してもよろしいですか?',
            async () => {
                try {
                    await this.db.deleteTraining(this.currentRecord.id);
                    this.showToast('記録を削除しました');
                    this.closeRecordDetailModal();
                    await this.loadRecordsList();
                    await this.loadTodayRecords();
                    await this.updateStatistics();
                } catch (error) {
                    console.error('記録削除エラー:', error);
                    this.showToast('記録の削除に失敗しました');
                }
            }
        );
    }

    // ========================================
    // Geminiレポート生成
    // ========================================
    async generateDailyReport() {
        this.showLoading(true);

        try {
            const today = new Date().toISOString().split('T')[0];
            const userId = this.userManager.getUserIdForData();
            const allRecords = await this.db.getTrainingsByUser(userId);
            const todayRecords = allRecords.filter(r => r.date === today);

            if (todayRecords.length === 0) {
                this.showToast('今日の記録がありません');
                this.showLoading(false);
                return;
            }

            // 種目ごとにグループ化
            const groupedByExercise = {};
            todayRecords.forEach(record => {
                if (!groupedByExercise[record.exerciseName]) {
                    groupedByExercise[record.exerciseName] = {
                        muscleGroup: record.muscleGroup,
                        sets: []
                    };
                }
                groupedByExercise[record.exerciseName].sets.push(record);
            });

            // 過去7日間のデータ
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const last7DaysRecords = allRecords.filter(r => new Date(r.date) >= sevenDaysAgo);
            const trainingDays = new Set(last7DaysRecords.map(r => r.date)).size;

            // 身体データ
            const allBodyData = await this.db.getBodyDataByUser(userId);
            const bodyData = allBodyData.length > 0 
                ? allBodyData.sort((a, b) => new Date(b.date) - new Date(a.date))[0] 
                : null;

            // レポート生成
            let report = `【筋トレレポート - ${this.formatDate(today)}】\n\n`;
            report += `※ ダンベル種目の重量は片手（1個）あたりの重量です。合計負荷は両手分で計算しています。\n\n`;
            
            report += `■ 今日のトレーニング内容\n`;
            Object.entries(groupedByExercise).forEach(([exerciseName, data], index) => {
                data.sets.sort((a, b) => a.setNumber - b.setNumber);
                const isDumbbell = isDumbbellExercise(exerciseName);
                const weightUnit = isDumbbell ? 'kg (片手)' : 'kg';
                const totalLoad = data.sets.reduce((sum, set) => {
                    const weight = isDumbbell ? set.weight * 2 : set.weight;
                    return sum + (weight * set.reps);
                }, 0);
                report += `${index + 1}. ${exerciseName} (${data.muscleGroup}):\n`;
                data.sets.forEach(set => {
                    report += `   第${set.setNumber}セット: ${set.weight}${weightUnit} × ${set.reps}回\n`;
                });
                report += `   合計負荷: ${totalLoad.toLocaleString()}kg\n`;
            });

            report += `\n■ 前回との比較\n`;
            for (const [exerciseName, data] of Object.entries(groupedByExercise)) {
                const previousRecords = allRecords.filter(r => 
                    r.exerciseName === exerciseName && r.date < today
                );
                
                if (previousRecords.length > 0) {
                    previousRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
                    const previousDate = previousRecords[0].date;
                    const previousDayRecords = previousRecords.filter(r => r.date === previousDate);
                    
                    const isDumbbell = isDumbbellExercise(exerciseName);
                    const todayTotalLoad = data.sets.reduce((sum, set) => {
                        const weight = isDumbbell ? set.weight * 2 : set.weight;
                        return sum + (weight * set.reps);
                    }, 0);
                    const previousTotalLoad = previousDayRecords.reduce((sum, set) => {
                        const weight = isDumbbell ? set.weight * 2 : set.weight;
                        return sum + (weight * set.reps);
                    }, 0);
                    const change = ((todayTotalLoad - previousTotalLoad) / previousTotalLoad) * 100;
                    
                    report += `- ${exerciseName}: 前回(${previousDate}) → 今回(${today}) (${change > 0 ? '+' : ''}${change.toFixed(1)}%)\n`;
                }
            }

            report += `\n■ 過去7日間のサマリー\n`;
            report += `- トレーニング実施日数: ${trainingDays}日\n`;
            
            // 部位別集計
            const muscleGroupStats = {};
            last7DaysRecords.forEach(r => {
                muscleGroupStats[r.muscleGroup] = (muscleGroupStats[r.muscleGroup] || 0) + 1;
            });
            const topMuscleGroups = Object.entries(muscleGroupStats)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([group, count]) => `${group}(${count}セット)`);
            report += `- 主な部位: ${topMuscleGroups.join(', ')}\n`;

            if (bodyData) {
                const bmi = (bodyData.weight / Math.pow(bodyData.height / 100, 2)).toFixed(1);
                report += `\n■ 身体データ\n`;
                report += `- 身長: ${bodyData.height}cm\n`;
                report += `- 体重: ${bodyData.weight}kg (記録日: ${bodyData.date})\n`;
                report += `- BMI: ${bmi}\n`;
            }

            // 総合統計
            const totalSets = todayRecords.length;
            const totalLoad = todayRecords.reduce((sum, r) => {
                const isDumbbell = isDumbbellExercise(r.exerciseName);
                const weight = isDumbbell ? r.weight * 2 : r.weight;
                return sum + (weight * r.reps);
            }, 0);
            const avgLoadPerSet = totalSets > 0 ? Math.round(totalLoad / totalSets) : 0;
            
            report += `\n■ 今日の統計\n`;
            report += `- 総セット数: ${totalSets}セット\n`;
            report += `- 総負荷量: ${totalLoad.toLocaleString()}kg\n`;
            report += `- 平均セット負荷: ${avgLoadPerSet}kg/セット\n`;

            report += `\n【依頼】\n`;
            report += `上記のデータをもとに、以下の観点から今日のトレーニングをレビューし、次回のトレーニング内容を具体的に提案してください:\n`;
            report += `1. 今日のトレーニングの評価（ボリューム、強度、部位選択）\n`;
            report += `2. 前回との比較から見える進捗状況\n`;
            report += `3. 次回のトレーニングでの具体的な目標（重量、回数、セット数）\n`;
            report += `4. フォームやテクニックに関するアドバイス\n`;
            report += `5. 休息と回復に関する推奨事項`;

            this.showReport(report);

            await this.db.addSubmission({
                type: 'daily',
                date: new Date().toISOString(),
                content: report,
                userId: this.userManager.getUserIdForData() // ユーザーIDを追加
            });

            await this.loadSubmissionHistory();

        } catch (error) {
            console.error('レポート生成エラー:', error);
            this.showToast('レポートの生成に失敗しました');
        } finally {
            this.showLoading(false);
        }
    }

    async generateAnalysisReport() {
        this.showLoading(true);

        try {
            const dateFrom = document.getElementById('analysisDateFrom').value;
            const dateTo = document.getElementById('analysisDateTo').value;
            
            if (!dateFrom || !dateTo) {
                this.showToast('分析期間を指定してください');
                this.showLoading(false);
                return;
            }

            const userId = this.userManager.getUserIdForData();
            const allRecords = await this.db.getTrainingsByUser(userId);
            const filteredRecords = allRecords.filter(r => r.date >= dateFrom && r.date <= dateTo);

            if (filteredRecords.length === 0) {
                this.showToast('指定期間に記録がありません');
                this.showLoading(false);
                return;
            }

            const periodText = `${this.formatDate(dateFrom)} 〜 ${this.formatDate(dateTo)}`;

            // レポート生成
            let report = `【トレーニング傾向分析】\n\n`;
            report += `■ 分析期間: ${periodText}\n`;
            report += `※ ダンベル種目の重量は片手（1個）あたりの重量です。合計負荷は両手分で計算しています。\n\n`;

            // トレーニングデータ(時系列)
            report += `■ トレーニングデータ(時系列)\n`;
            const recordsByDate = {};
            filteredRecords.forEach(r => {
                if (!recordsByDate[r.date]) {
                    recordsByDate[r.date] = {};
                }
                if (!recordsByDate[r.date][r.exerciseName]) {
                    recordsByDate[r.date][r.exerciseName] = [];
                }
                recordsByDate[r.date][r.exerciseName].push(r);
            });

            const sortedDates = Object.keys(recordsByDate).sort();
            sortedDates.forEach(date => {
                report += `--- ${this.formatDate(date)} ---\n`;
                Object.entries(recordsByDate[date]).forEach(([exerciseName, sets]) => {
                    sets.sort((a, b) => a.setNumber - b.setNumber);
                    const muscleGroup = sets[0].muscleGroup;
                    const isDumbbell = isDumbbellExercise(exerciseName);
                    const weightUnit = isDumbbell ? 'kg (片手)' : 'kg';
                    report += `${exerciseName} (${muscleGroup}):\n`;
                    sets.forEach(set => {
                        report += `  第${set.setNumber}セット: ${set.weight}${weightUnit} × ${set.reps}回\n`;
                    });
                });
                report += `\n`;
            });

            // サマリー統計
            report += `■ サマリー統計\n`;
            const trainingDays = sortedDates.length;
            report += `- 総トレーニング日数: ${trainingDays}日\n`;

            const daySpan = (new Date(dateTo) - new Date(dateFrom)) / (1000 * 60 * 60 * 24) + 1;
            const weeklyFreq = (trainingDays / daySpan) * 7;
            report += `- 週間平均頻度: ${weeklyFreq.toFixed(1)}日/週\n\n`;

            // 種目別統計
            report += `- 種目別統計:\n`;
            const exerciseStats = {};
            filteredRecords.forEach(r => {
                if (!exerciseStats[r.exerciseName]) {
                    exerciseStats[r.exerciseName] = {
                        sets: [],
                        muscleGroup: r.muscleGroup
                    };
                }
                exerciseStats[r.exerciseName].sets.push(r);
            });

            Object.entries(exerciseStats).forEach(([exercise, data]) => {
                const totalSets = data.sets.length;
                const isDumbbell = isDumbbellExercise(exercise);
                const weightUnit = isDumbbell ? 'kg (片手)' : 'kg';
                const avgWeight = data.sets.reduce((sum, s) => sum + s.weight, 0) / totalSets;
                const maxWeight = Math.max(...data.sets.map(s => s.weight));
                report += `  * ${exercise} (${data.muscleGroup}): ${totalSets}セット実施, 平均${avgWeight.toFixed(1)}${weightUnit}, 最大${maxWeight}${weightUnit}\n`;
            });

            // 部位別総負荷量
            report += `\n- 部位別総負荷量:\n`;
            const muscleGroupLoad = {};
            let totalLoadSum = 0;
            filteredRecords.forEach(r => {
                const isDumbbell = isDumbbellExercise(r.exerciseName);
                const weight = isDumbbell ? r.weight * 2 : r.weight;
                const load = weight * r.reps;
                muscleGroupLoad[r.muscleGroup] = (muscleGroupLoad[r.muscleGroup] || 0) + load;
                totalLoadSum += load;
            });

            Object.entries(muscleGroupLoad)
                .sort((a, b) => b[1] - a[1])
                .forEach(([group, load]) => {
                    const percentage = (load / totalLoadSum) * 100;
                    report += `  * ${group}: ${load.toLocaleString()}kg (${percentage.toFixed(1)}%)\n`;
                });

            // 身体データ
            const allBodyDataForAnalysis = await this.db.getBodyDataByUser(userId);
            const bodyData = allBodyDataForAnalysis.length > 0 
                ? allBodyDataForAnalysis.sort((a, b) => new Date(b.date) - new Date(a.date))[0] 
                : null;
            if (bodyData) {
                const bmi = (bodyData.weight / Math.pow(bodyData.height / 100, 2)).toFixed(1);
                report += `\n■ 身体データ\n`;
                report += `- 身長: ${bodyData.height}cm\n`;
                report += `- 体重: ${bodyData.weight}kg (最終記録日: ${bodyData.date})\n`;
                report += `- BMI: ${bmi}\n`;
                
                // 体重変化の追跡（複数データがある場合）
                if (allBodyDataForAnalysis.length > 1) {
                    const sortedBodyData = allBodyDataForAnalysis.sort((a, b) => new Date(a.date) - new Date(b.date));
                    const firstData = sortedBodyData[0];
                    const lastData = sortedBodyData[sortedBodyData.length - 1];
                    const weightChange = lastData.weight - firstData.weight;
                    const daysBetween = Math.round((new Date(lastData.date) - new Date(firstData.date)) / (1000 * 60 * 60 * 24));
                    report += `- 体重変化: ${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)}kg (${daysBetween}日間)\n`;
                }
            }

            // 期間全体の統計
            const totalSetsAll = filteredRecords.length;
            const avgSetsPerDay = trainingDays > 0 ? (totalSetsAll / trainingDays).toFixed(1) : 0;
            
            report += `\n■ 期間全体の統計\n`;
            report += `- 総セット数: ${totalSetsAll}セット\n`;
            report += `- 1日平均セット数: ${avgSetsPerDay}セット\n`;
            report += `- 総負荷量: ${totalLoadSum.toLocaleString()}kg\n`;
            report += `- 実施種目数: ${Object.keys(exerciseStats).length}種目\n`;

            report += `\n【依頼】\n`;
            report += `以下の観点から詳細に分析し、今後のトレーニング戦略を提案してください:\n`;
            report += `1. 種目ごとの成長傾向と停滞の有無（重量・回数の推移）\n`;
            report += `2. 部位バランスの評価（上半身/下半身、押す/引く動作のバランス）\n`;
            report += `3. トレーニング頻度とボリュームの適切性\n`;
            report += `4. BMIと体重変化を考慮した体作りのアドバイス\n`;
            report += `5. 今後4週間の具体的なトレーニングプログラム提案（週ごとの種目・重量・回数・休息日）\n`;
            report += `6. 停滞を打破するための具体的な戦略（強度変更、種目変更、ボリューム調整、休息改善など）\n`;
            report += `7. 栄養面での推奨事項（タンパク質摂取量、カロリー目安など）`;

            this.showReport(report);

            await this.db.addSubmission({
                type: 'analysis',
                date: new Date().toISOString(),
                period: `${dateFrom}_${dateTo}`,
                content: report,
                userId: this.userManager.getUserIdForData() // ユーザーIDを追加
            });

            await this.loadSubmissionHistory();

        } catch (error) {
            console.error('分析レポート生成エラー:', error);
            this.showToast('分析レポートの生成に失敗しました');
        } finally {
            this.showLoading(false);
        }
    }

    showReport(content) {
        document.getElementById('reportContent').value = content;
        document.getElementById('reportPreview').classList.remove('hidden');
        document.getElementById('copySuccessMessage').classList.add('hidden');
        
        document.getElementById('reportPreview').scrollIntoView({ behavior: 'smooth' });
    }

    async copyReport() {
        const content = document.getElementById('reportContent').value;
        
        try {
            await navigator.clipboard.writeText(content);
            document.getElementById('copySuccessMessage').classList.remove('hidden');
            this.showToast('クリップボードにコピーしました! 📋');
            
            setTimeout(() => {
                document.getElementById('copySuccessMessage').classList.add('hidden');
            }, 3000);
        } catch (error) {
            console.error('コピーエラー:', error);
            this.showToast('コピーに失敗しました');
        }
    }

    async saveGemUrl() {
        const gemUrl = document.getElementById('gemUrlInput').value.trim();
        
        if (!gemUrl) {
            this.showToast('URLを入力してください');
            return;
        }
        
        // URLの簡易バリデーション
        if (!gemUrl.startsWith('https://gemini.google.com/')) {
            this.showToast('正しいGemini URLを入力してください（https://gemini.google.com/ で始まる必要があります）');
            return;
        }
        
        try {
            await this.db.setSetting('gemUrl', gemUrl);
            this.showToast('Gem URLを保存しました! 💎');
        } catch (error) {
            console.error('Gem URL保存エラー:', error);
            this.showToast('URLの保存に失敗しました');
        }
    }
    
    async loadGemUrl() {
        const gemUrl = await this.db.getSetting('gemUrl');
        if (gemUrl) {
            const input = document.getElementById('gemUrlInput');
            if (input) {
                input.value = gemUrl;
            }
        }
    }

    async openGemini() {
        const gemUrl = await this.db.getSetting('gemUrl');
        
        if (gemUrl) {
            // 保存されたGem URLを開く
            window.open(gemUrl, '_blank');
        } else {
            // 未設定の場合は通常のGeminiを開く
            const shouldSetUrl = confirm(
                '専用Gem URLが設定されていません。\n\n' +
                '通常のGeminiを開きますか？\n\n' +
                '専用Gemを使用する場合は、先にGem URLを設定してください。'
            );
            
            if (shouldSetUrl) {
                window.open('https://gemini.google.com/', '_blank');
            }
        }
    }

    async loadSubmissionHistory() {
        const userId = this.userManager.getUserIdForData();
        const submissions = await this.db.getSubmissionsByUser(userId, 3);
        const container = document.getElementById('submissionHistory');
        
        if (submissions.length === 0) {
            container.innerHTML = '<p class="text-muted">まだ送信履歴がありません</p>';
            return;
        }

        container.innerHTML = submissions.map(sub => {
            const typeText = sub.type === 'daily' ? '日次レポート' : '傾向分析';
            const date = new Date(sub.date);
            
            return `
                <div class="submission-item">
                    <span class="submission-type">${typeText}</span><br>
                    <span class="submission-date">${this.formatDateTime(date)}</span>
                </div>
            `;
        }).join('');
    }

    // ========================================
    // 身体データ
    // ========================================
    async saveBodyData(e) {
        e.preventDefault();

        const height = parseFloat(document.getElementById('height').value);
        const weight = parseFloat(document.getElementById('weight-body').value);

        if (!height || !weight) {
            this.showToast('身長と体重を入力してください');
            return;
        }

        const bodyData = {
            date: new Date().toISOString().split('T')[0],
            height,
            weight,
            userId: this.userManager.getUserIdForData() // ユーザーIDを追加
        };

        try {
            await this.db.saveBodyData(bodyData);
            this.showToast('身体データを保存しました');
            await this.loadBodyData();
        } catch (error) {
            console.error('身体データ保存エラー:', error);
            this.showToast('身体データの保存に失敗しました');
        }
    }

    async loadBodyData() {
        const userId = this.userManager.getUserIdForData();
        const allBodyData = await this.db.getBodyDataByUser(userId);
        const bodyData = allBodyData.length > 0 
            ? allBodyData.sort((a, b) => new Date(b.date) - new Date(a.date))[0] 
            : null;
        const container = document.getElementById('bodyDataDisplay');
        
        if (!bodyData) {
            container.innerHTML = '<p class="text-muted">まだ身体データが登録されていません</p>';
            return;
        }

        document.getElementById('height').value = bodyData.height;
        document.getElementById('weight-body').value = bodyData.weight;

        const bmi = (bodyData.weight / ((bodyData.height / 100) ** 2)).toFixed(1);
        
        container.innerHTML = `
            <div class="body-data-item">
                <span>身長</span>
                <span>${bodyData.height} cm</span>
            </div>
            <div class="body-data-item">
                <span>体重</span>
                <span>${bodyData.weight} kg</span>
            </div>
            <div class="body-data-item">
                <span>BMI</span>
                <span>${bmi}</span>
            </div>
            <div class="body-data-item">
                <span>最終更新</span>
                <span>${bodyData.date}</span>
            </div>
        `;
    }

    // ========================================
    // データ管理
    // ========================================
    async exportData() {
        try {
            const data = {
                version: 2,
                exportDate: new Date().toISOString(),
                trainings: await this.db.getAllTrainings(),
                bodyData: await this.db.getLatestBodyData(),
                submissions: await this.db.getLatestSubmissions(100),
                darkMode: this.darkMode
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `training-data-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            this.showToast('データをエクスポートしました');
        } catch (error) {
            console.error('エクスポートエラー:', error);
            this.showToast('エクスポートに失敗しました');
        }
    }

    async importData(e) {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            if (!data.version || !data.trainings) {
                this.showToast('無効なデータファイルです');
                return;
            }

            this.showConfirmDialog(
                'データをインポート',
                '現在のデータに追加されます。よろしいですか?',
                async () => {
                    try {
                        for (const training of data.trainings) {
                            delete training.id;
                            await this.db.addTraining(training);
                        }

                        if (data.bodyData) {
                            await this.db.saveBodyData(data.bodyData);
                        }

                        this.showToast('データをインポートしました');
                        
                        await this.loadRecordsList();
                        await this.updateStatistics();
                        await this.loadTodayRecords();
                        await this.loadBodyData();
                    } catch (error) {
                        console.error('インポートエラー:', error);
                        this.showToast('インポートに失敗しました');
                    }
                }
            );
        } catch (error) {
            console.error('ファイル読み込みエラー:', error);
            this.showToast('ファイルの読み込みに失敗しました');
        }

        e.target.value = '';
    }



    // ========================================
    // サンプルデータ管理
    // ========================================
    async seedTrainingData() {
        this.showConfirmDialog(
            'サンプルデータを投入',
            '過去30日分のトレーニングデータ（約250件）を投入します。よろしいですか？',
            async () => {
                try {
                    this.showLoading(true);
                    console.log('🌱 サンプルデータ投入開始...');
                    
                    const today = new Date();
                    const daysToGenerate = 30;
                    
                    // トレーニングプログラム
                    const trainingPrograms = {
                        push: {
                            exercises: [
                                { name: 'ベンチプレス', muscleGroup: '胸', sets: 4, weightRange: [60, 80], repsRange: [8, 12] },
                                { name: 'インクラインダンベルプレス', muscleGroup: '胸', sets: 3, weightRange: [24, 32], repsRange: [10, 12] },
                                { name: 'ダンベルフライ', muscleGroup: '胸', sets: 3, weightRange: [16, 20], repsRange: [12, 15] },
                                { name: 'ショルダープレス', muscleGroup: '肩', sets: 3, weightRange: [20, 28], repsRange: [10, 12] },
                                { name: 'サイドレイズ', muscleGroup: '肩', sets: 3, weightRange: [8, 12], repsRange: [12, 15] },
                                { name: 'トライセプスエクステンション', muscleGroup: '腕', sets: 3, weightRange: [12, 16], repsRange: [12, 15] }
                            ]
                        },
                        pull: {
                            exercises: [
                                { name: 'デッドリフト', muscleGroup: '背中', sets: 4, weightRange: [80, 100], repsRange: [6, 8] },
                                { name: 'ラットプルダウン', muscleGroup: '背中', sets: 3, weightRange: [50, 60], repsRange: [10, 12] },
                                { name: 'ダンベルロウ', muscleGroup: '背中', sets: 3, weightRange: [28, 36], repsRange: [10, 12] },
                                { name: 'シーテッドロウ', muscleGroup: '背中', sets: 3, weightRange: [40, 50], repsRange: [12, 15] },
                                { name: 'バーベルカール', muscleGroup: '腕', sets: 3, weightRange: [20, 24], repsRange: [10, 12] },
                                { name: 'ハンマーカール', muscleGroup: '腕', sets: 3, weightRange: [12, 16], repsRange: [12, 15] }
                            ]
                        },
                        legs: {
                            exercises: [
                                { name: 'スクワット', muscleGroup: '脚', sets: 4, weightRange: [80, 100], repsRange: [8, 12] },
                                { name: 'レッグプレス', muscleGroup: '脚', sets: 3, weightRange: [120, 150], repsRange: [10, 12] },
                                { name: 'レッグカール', muscleGroup: '脚', sets: 3, weightRange: [30, 40], repsRange: [12, 15] },
                                { name: 'レッグエクステンション', muscleGroup: '脚', sets: 3, weightRange: [40, 50], repsRange: [12, 15] },
                                { name: 'カーフレイズ', muscleGroup: '脚', sets: 3, weightRange: [60, 80], repsRange: [15, 20] },
                                { name: 'クランチ', muscleGroup: '腹筋', sets: 3, weightRange: [0, 0], repsRange: [20, 30] }
                            ]
                        }
                    };
                    
                    const programTypes = ['push', 'pull', 'legs'];
                    let recordCount = 0;
                    const userId = 'dev'; // 開発者IDを付与
                    
                    // ランダムにトレーニング日を選択（過去30日間で12-15日）
                    const trainingDaysCount = 12 + Math.floor(Math.random() * 4); // 12-15日
                    const trainingDays = [];
                    
                    // 重複しないランダムな日付を生成
                    while (trainingDays.length < trainingDaysCount) {
                        const randomDay = Math.floor(Math.random() * (daysToGenerate + 1));
                        if (!trainingDays.includes(randomDay)) {
                            trainingDays.push(randomDay);
                        }
                    }
                    
                    // 日付順にソート（古い順）
                    trainingDays.sort((a, b) => b - a);
                    
                    // 各トレーニング日にデータを生成
                    let programIndex = 0;
                    for (const day of trainingDays) {
                        const date = new Date(today);
                        date.setDate(date.getDate() - day);
                        const dateStr = date.toISOString().split('T')[0];
                        
                        // プログラムを順番に適用（push → pull → legs → push ...）
                        const programType = programTypes[programIndex % programTypes.length];
                        const program = trainingPrograms[programType];
                        
                        console.log(`📅 ${dateStr} (${programType.toUpperCase()}) のデータを生成中...`);
                        
                        for (const exercise of program.exercises) {
                            // 進捗係数（古い記録ほど軽い重量）
                            const progressFactor = 1 + (daysToGenerate - day) / daysToGenerate * 0.15;
                            
                            for (let set = 1; set <= exercise.sets; set++) {
                                const weightReduction = (set - 1) * 0.05;
                                const baseWeight = exercise.weightRange[0] + 
                                    Math.random() * (exercise.weightRange[1] - exercise.weightRange[0]);
                                const weight = Math.round(baseWeight * progressFactor * (1 - weightReduction));
                                
                                const repsReduction = (set - 1) * 1;
                                const baseReps = exercise.repsRange[0] + 
                                    Math.floor(Math.random() * (exercise.repsRange[1] - exercise.repsRange[0] + 1));
                                const reps = Math.max(exercise.repsRange[0], baseReps - repsReduction);
                                
                                const training = {
                                    date: dateStr,
                                    muscleGroup: exercise.muscleGroup,
                                    exerciseName: exercise.name,
                                    setNumber: set,
                                    weight: weight,
                                    reps: reps,
                                    memo: set === 1 ? '調子良好！ [SAMPLE]' : '[SAMPLE]',
                                    userId: userId // 開発者IDを追加
                                };
                                
                                await this.db.addTraining(training);
                                recordCount++;
                            }
                        }
                        
                        programIndex++;
                    }
                    
                    // 身体データも追加
                    console.log('📏 身体データを投入中...');
                    let bodyDataCount = 0;
                    const baseTimestamp = Date.now();
                    for (let week = 4; week >= 0; week--) {
                        const date = new Date(today);
                        date.setDate(date.getDate() - week * 7);
                        const dateStr = date.toISOString().split('T')[0];
                        const weight = 70 - week * 0.3;
                        
                        await this.db.addBodyData({
                            id: baseTimestamp + bodyDataCount, // 一意なIDを生成
                            date: dateStr,
                            height: 175,
                            weight: Math.round(weight * 10) / 10,
                            userId: userId // 開発者IDを追加
                        });
                        bodyDataCount++;
                    }
                    
                    console.log(`✅ サンプルデータ投入完了！`);
                    console.log(`📊 トレーニング記録: ${recordCount}件`);
                    console.log(`📏 身体データ: ${bodyDataCount}件`);
                    
                    // UIを更新
                    await this.loadRecordsList();
                    await this.updateStatistics();
                    await this.loadTodayRecords();
                    await this.loadBodyData();
                    
                    this.showLoading(false);
                    this.showToast(`サンプルデータを${recordCount}件登録しました！`);
                    
                } catch (error) {
                    console.error('サンプルデータ投入エラー:', error);
                    this.showLoading(false);
                    this.showToast('サンプルデータの投入に失敗しました');
                }
            }
        );
    }

    async deleteSampleData() {
        this.showConfirmDialog(
            'サンプルデータ削除',
            '全てのサンプルデータ（[SAMPLE]マーカー付き）を削除してもよろしいですか？\n\nこの操作は取り消せません。',
            async () => {
                try {
                    this.showLoading(true, 'サンプルデータを削除中...');
                    
                    const userId = this.userManager.getUserIdForData();
                    
                    // トレーニング記録から[SAMPLE]を含むものを削除
                    console.log('🗑️ サンプルトレーニングデータを削除中...');
                    const allTrainings = await this.db.getTrainingsByUser(userId);
                    let deletedTrainings = 0;
                    
                    for (const training of allTrainings) {
                        if (training.memo && training.memo.includes('[SAMPLE]')) {
                            await this.db.deleteTraining(training.id);
                            deletedTrainings++;
                        }
                    }
                    
                    // 身体データから[SAMPLE]マーカー付き（または特定の条件）を削除
                    // 身体データにはmemoフィールドがないため、devユーザーの全データを削除するか、
                    // またはサンプルデータ投入時に特別なマーカーを付ける必要があります
                    // ここでは、サンプルデータ投入時のデータのみ削除（身長175cm固定のもの）
                    console.log('🗑️ サンプル身体データを削除中...');
                    const allBodyData = await this.db.getBodyDataByUser(userId);
                    let deletedBodyData = 0;
                    
                    // サンプルデータは身長175cm固定なので、それを条件に削除
                    for (const bodyData of allBodyData) {
                        if (bodyData.height === 175) {
                            await this.db.deleteBodyData(bodyData.id);
                            deletedBodyData++;
                        }
                    }
                    
                    console.log(`✅ サンプルデータ削除完了！`);
                    console.log(`📊 トレーニング記録: ${deletedTrainings}件削除`);
                    console.log(`📏 身体データ: ${deletedBodyData}件削除`);
                    
                    // UIを更新
                    await this.loadRecordsList();
                    await this.updateStatistics();
                    await this.loadTodayRecords();
                    await this.loadBodyData();
                    
                    this.showLoading(false);
                    this.showToast(`サンプルデータを削除しました（トレーニング${deletedTrainings}件、身体データ${deletedBodyData}件）`);
                    
                } catch (error) {
                    console.error('サンプルデータ削除エラー:', error);
                    this.showLoading(false);
                    this.showToast('サンプルデータの削除に失敗しました');
                }
            }
        );
    }

    // ========================================
    // ユーティリティ
    // ========================================
    formatDate(dateString) {
        const date = new Date(dateString);
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    }

    formatDateTime(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}/${month}/${day} ${hours}:${minutes}`;
    }

    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.remove('hidden');
        
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    showConfirmDialog(title, message, onConfirm) {
        // Promiseバージョンと従来のコールバックバージョンの両方をサポート
        if (typeof onConfirm === 'function') {
            // 従来のコールバックバージョン
            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMessage').textContent = message;
            document.getElementById('confirmDialog').classList.remove('hidden');

            const handleYes = () => {
                onConfirm();
                cleanup();
            };

            const handleNo = () => {
                cleanup();
            };

            const cleanup = () => {
                document.getElementById('confirmDialog').classList.add('hidden');
                document.getElementById('confirmYes').removeEventListener('click', handleYes);
                document.getElementById('confirmNo').removeEventListener('click', handleNo);
            };

            document.getElementById('confirmYes').addEventListener('click', handleYes);
            document.getElementById('confirmNo').addEventListener('click', handleNo);
        } else {
            // Promiseバージョン
            return new Promise((resolve) => {
                document.getElementById('confirmTitle').textContent = title;
                document.getElementById('confirmMessage').textContent = message;
                document.getElementById('confirmDialog').classList.remove('hidden');

                const handleYes = () => {
                    resolve(true);
                    cleanup();
                };

                const handleNo = () => {
                    resolve(false);
                    cleanup();
                };

                const cleanup = () => {
                    document.getElementById('confirmDialog').classList.add('hidden');
                    document.getElementById('confirmYes').removeEventListener('click', handleYes);
                    document.getElementById('confirmNo').removeEventListener('click', handleNo);
                };

                document.getElementById('confirmYes').addEventListener('click', handleYes);
                document.getElementById('confirmNo').addEventListener('click', handleNo);
            });
        }
    }

    // ========================================
    // マスタデータ管理
    // ========================================
    async initDefaultMasterData() {
        // 初期部位データ
        const defaultMuscleGroups = [
            { name: '胸', order: 1 },
            { name: '背中', order: 2 },
            { name: '脚', order: 3 },
            { name: '肩', order: 4 },
            { name: '腕', order: 5 },
            { name: '腹筋', order: 6 },
            { name: '全身', order: 7 }
        ];

        for (const mg of defaultMuscleGroups) {
            await this.db.addMuscleGroup(mg.name, mg.order);
        }

        // 初期種目データ
        const defaultExercises = EXERCISE_LIST;

        for (const [muscleGroup, exercises] of Object.entries(defaultExercises)) {
            for (const exercise of exercises) {
                await this.db.addExercise(muscleGroup, exercise);
            }
        }
    }

    async loadMuscleGroupsDropdown() {
        const muscleGroups = await this.db.getAllMuscleGroups();
        
        // 記録フォーム
        const muscleGroupSelect = document.getElementById('muscleGroup');
        muscleGroupSelect.innerHTML = '';
        muscleGroups.forEach(mg => {
            const option = document.createElement('option');
            option.value = mg.name;
            option.textContent = mg.name;
            muscleGroupSelect.appendChild(option);
        });

        // 最初の部位を選択
        if (muscleGroups.length > 0) {
            muscleGroupSelect.value = muscleGroups[0].name;
            await this.loadExercisesDropdown();
        }

        // フィルター用ドロップダウン
        const filterMuscleGroupSelect = document.getElementById('filterMuscleGroup');
        filterMuscleGroupSelect.innerHTML = '<option value="all">全部位</option>';
        muscleGroups.forEach(mg => {
            const option = document.createElement('option');
            option.value = mg.name;
            option.textContent = mg.name;
            filterMuscleGroupSelect.appendChild(option);
        });

        // 編集モーダル用ドロップダウン
        const editMuscleGroupSelect = document.getElementById('editMuscleGroup');
        editMuscleGroupSelect.innerHTML = '';
        muscleGroups.forEach(mg => {
            const option = document.createElement('option');
            option.value = mg.name;
            option.textContent = mg.name;
            editMuscleGroupSelect.appendChild(option);
        });

        // マスタ管理用ドロップダウン
        const exerciseMuscleGroupSelect = document.getElementById('exerciseMuscleGroup');
        exerciseMuscleGroupSelect.innerHTML = '<option value="">部位を選択してください</option>';
        muscleGroups.forEach(mg => {
            const option = document.createElement('option');
            option.value = mg.name;
            option.textContent = mg.name;
            exerciseMuscleGroupSelect.appendChild(option);
        });
    }

    async loadExercisesDropdown() {
        const muscleGroup = document.getElementById('muscleGroup').value;
        if (!muscleGroup) return;

        const exercises = await this.db.getExercisesByMuscleGroup(muscleGroup);
        
        const exerciseSelect = document.getElementById('exerciseName');
        exerciseSelect.innerHTML = '<option value="">種目を選択してください</option>';
        
        exercises.forEach(ex => {
            const option = document.createElement('option');
            option.value = ex.name;
            option.textContent = ex.name;
            exerciseSelect.appendChild(option);
        });
    }

    async updateExerciseList() {
        await this.loadExercisesDropdown();
        // 重量ラベルをリセット
        const weightLabel = document.getElementById('weightLabel');
        const weightHelp = document.getElementById('weightHelp');
        if (weightLabel) weightLabel.textContent = '重量 (kg)';
        if (weightHelp) weightHelp.style.display = 'none';
    }

    async updateEditExerciseList() {
        const muscleGroup = document.getElementById('editMuscleGroup').value;
        if (!muscleGroup) return;

        const exercises = await this.db.getExercisesByMuscleGroup(muscleGroup);
        
        const exerciseSelect = document.getElementById('editExerciseName');
        const currentValue = exerciseSelect.value;
        exerciseSelect.innerHTML = '';
        
        exercises.forEach(ex => {
            const option = document.createElement('option');
            option.value = ex.name;
            option.textContent = ex.name;
            exerciseSelect.appendChild(option);
        });
        
        if (currentValue) {
            exerciseSelect.value = currentValue;
        }
    }

    async loadMasterManagement() {
        await this.loadMuscleGroupsList();
        await this.loadMasterExerciseMuscleGroupDropdown();
    }

    async loadMasterExerciseMuscleGroupDropdown() {
        const muscleGroups = await this.db.getAllMuscleGroups();
        const exerciseMuscleGroupSelect = document.getElementById('exerciseMuscleGroup');
        
        if (!exerciseMuscleGroupSelect) {
            return;
        }
        
        exerciseMuscleGroupSelect.innerHTML = '<option value="">部位を選択してください</option>';
        muscleGroups.forEach(mg => {
            const option = document.createElement('option');
            option.value = mg.name;
            option.textContent = mg.name;
            exerciseMuscleGroupSelect.appendChild(option);
        });
    }

    async loadMuscleGroupsList() {
        const muscleGroups = await this.db.getAllMuscleGroups();
        const container = document.getElementById('muscleGroupsList');
        
        if (muscleGroups.length === 0) {
            container.innerHTML = '<p class="text-muted">部位が登録されていません</p>';
            return;
        }

        container.innerHTML = muscleGroups.map(mg => `
            <div class="master-item">
                <span class="master-item-name">${mg.name}</span>
                <button class="master-item-delete" onclick="app.deleteMuscleGroupConfirm(${mg.id})">削除</button>
            </div>
        `).join('');
    }

    async loadExercisesList() {
        const muscleGroup = document.getElementById('exerciseMuscleGroup').value;
        const container = document.getElementById('exercisesList');
        
        if (!muscleGroup) {
            container.innerHTML = '<p class="text-muted">部位を選択してください</p>';
            return;
        }

        const exercises = await this.db.getExercisesByMuscleGroup(muscleGroup);
        
        if (exercises.length === 0) {
            container.innerHTML = '<p class="text-muted">種目が登録されていません</p>';
            return;
        }

        container.innerHTML = exercises.map(ex => `
            <div class="master-item">
                <span class="master-item-name">${ex.name}</span>
                <button class="master-item-delete" onclick="app.deleteExerciseConfirm(${ex.id})">削除</button>
            </div>
        `).join('');
    }

    async addMuscleGroup() {
        const name = document.getElementById('newMuscleGroup').value.trim();
        
        if (!name) {
            this.showToast('部位名を入力してください');
            return;
        }

        // 重複チェック
        const existing = await this.db.getMuscleGroupByName(name);
        if (existing) {
            this.showToast('既に登録されています');
            return;
        }

        try {
            const muscleGroups = await this.db.getAllMuscleGroups();
            const order = muscleGroups.length + 1;
            await this.db.addMuscleGroup(name, order);
            
            document.getElementById('newMuscleGroup').value = '';
            await this.loadMuscleGroupsList();
            await this.loadMuscleGroupsDropdown();
            await this.loadMasterExerciseMuscleGroupDropdown();
            this.showToast('部位を追加しました');
        } catch (error) {
            console.error('部位追加エラー:', error);
            this.showToast('部位の追加に失敗しました');
        }
    }

    async deleteMuscleGroupConfirm(id) {
        this.showConfirmDialog(
            '部位を削除',
            'この部位を削除してもよろしいですか? 関連する種目も削除されます。',
            async () => {
                try {
                    await this.db.deleteMuscleGroup(id);
                    await this.loadMuscleGroupsList();
                    await this.loadMuscleGroupsDropdown();
                    await this.loadMasterExerciseMuscleGroupDropdown();
                    this.showToast('部位を削除しました');
                } catch (error) {
                    console.error('部位削除エラー:', error);
                    this.showToast('部位の削除に失敗しました');
                }
            }
        );
    }

    async addExercise() {
        const muscleGroup = document.getElementById('exerciseMuscleGroup').value;
        const name = document.getElementById('newExercise').value.trim();
        
        if (!muscleGroup) {
            this.showToast('部位を選択してください');
            return;
        }

        if (!name) {
            this.showToast('種目名を入力してください');
            return;
        }

        try {
            await this.db.addExercise(muscleGroup, name);
            
            document.getElementById('newExercise').value = '';
            await this.loadExercisesList();
            
            // 現在選択中の部位と一致する場合は種目ドロップダウンも更新
            if (document.getElementById('muscleGroup').value === muscleGroup) {
                await this.loadExercisesDropdown();
            }
            
            this.showToast('種目を追加しました');
        } catch (error) {
            console.error('種目追加エラー:', error);
            this.showToast('種目の追加に失敗しました');
        }
    }

    async deleteExerciseConfirm(id) {
        this.showConfirmDialog(
            '種目を削除',
            'この種目を削除してもよろしいですか?',
            async () => {
                try {
                    await this.db.deleteExercise(id);
                    await this.loadExercisesList();
                    this.showToast('種目を削除しました');
                } catch (error) {
                    console.error('種目削除エラー:', error);
                    this.showToast('種目の削除に失敗しました');
                }
            }
        );
    }

    switchToUserMode() {
        this.userManager.switchToUser();
        this.updateUserModeUI();
        this.reloadAllData();
        this.showToast('ユーザーモードに切り替えました');
    }

    switchToDeveloperMode() {
        this.userManager.switchToDeveloper();
        this.updateUserModeUI();
        this.reloadAllData();
        this.showToast('開発者モードに切り替えました');
    }

    async reloadAllData() {
        console.log('🔄 データ再読み込み中...');
        await this.loadTodayRecords();
        await this.loadRecordsList();
        await this.updateStatistics();
        await this.loadBodyData();
        await this.loadSubmissionHistory();
        console.log('✅ データ再読み込み完了');
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('service-worker.js')
                .then(registration => {
                    console.log('Service Worker registered:', registration);
                })
                .catch(error => {
                    console.error('Service Worker registration failed:', error);
                });
        }
    }
}

// ========================================
// アプリケーション起動
// ========================================
let app;

document.addEventListener('DOMContentLoaded', async () => {
    // URLパラメータで強制リセットをチェック
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reset') === 'true') {
        console.log('🔄 強制リセットモード開始');
        
        try {
            // Service Workerを先にアンレジスター
            if ('serviceWorker' in navigator) {
                const registrations = await navigator.serviceWorker.getRegistrations();
                for (const registration of registrations) {
                    await registration.unregister();
                    console.log('✅ Service Workerをアンレジスターしました');
                }
            }
            
            // キャッシュをクリア
            if ('caches' in window) {
                const names = await caches.keys();
                await Promise.all(names.map(name => caches.delete(name)));
                console.log('✅ キャッシュをクリアしました');
            }
            
            // データベースを削除
            const deleteDB = () => {
                return new Promise((resolve, reject) => {
                    const deleteRequest = indexedDB.deleteDatabase('TrainingAppDB');
                    
                    deleteRequest.onsuccess = () => {
                        console.log('✅ データベースを削除しました');
                        resolve();
                    };
                    
                    deleteRequest.onerror = (event) => {
                        console.error('❌ データベース削除エラー:', event);
                        reject(event);
                    };
                    
                    deleteRequest.onblocked = () => {
                        console.warn('⚠️ データベース削除がブロックされました');
                        // ブロックされても続行を試みる
                        setTimeout(() => resolve(), 1000);
                    };
                });
            };
            
            await deleteDB();
            
            // URLパラメータを削除して強制リロード
            console.log('🔄 ページを再読み込みします...');
            setTimeout(() => {
                window.location.replace(window.location.pathname);
            }, 500);
            
        } catch (error) {
            console.error('❌ リセットエラー:', error);
            alert('リセットに失敗しました。ブラウザを完全に終了してから再度お試しください。');
        }
        
        return; // 通常の初期化は行わない
    }
    
    app = new TrainingApp();
    await app.init();
});

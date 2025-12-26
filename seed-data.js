// サンプルトレーニングデータを投入するスクリプト

async function seedTrainingData() {
    console.log('🌱 サンプルデータ投入開始...');
    
    // データベースマネージャーのインスタンスを取得
    const db = app.db;
    const userId = 'dev'; // 開発者IDを付与
    
    // 今日の日付から過去30日間のデータを生成
    const today = new Date();
    const daysToGenerate = 30;
    
    // トレーニングプログラム（週3回、プッシュ・プル・レッグ）
    const trainingPrograms = {
        push: { // 胸・肩・腕（三頭筋）
            exercises: [
                { name: 'ベンチプレス', muscleGroup: '胸', sets: 4, weightRange: [60, 80], repsRange: [8, 12] },
                { name: 'インクラインダンベルプレス', muscleGroup: '胸', sets: 3, weightRange: [24, 32], repsRange: [10, 12] },
                { name: 'ダンベルフライ', muscleGroup: '胸', sets: 3, weightRange: [16, 20], repsRange: [12, 15] },
                { name: 'ショルダープレス', muscleGroup: '肩', sets: 3, weightRange: [20, 28], repsRange: [10, 12] },
                { name: 'サイドレイズ', muscleGroup: '肩', sets: 3, weightRange: [8, 12], repsRange: [12, 15] },
                { name: 'トライセプスエクステンション', muscleGroup: '腕', sets: 3, weightRange: [12, 16], repsRange: [12, 15] }
            ]
        },
        pull: { // 背中・腕（二頭筋）
            exercises: [
                { name: 'デッドリフト', muscleGroup: '背中', sets: 4, weightRange: [80, 100], repsRange: [6, 8] },
                { name: 'ラットプルダウン', muscleGroup: '背中', sets: 3, weightRange: [50, 60], repsRange: [10, 12] },
                { name: 'ダンベルロウ', muscleGroup: '背中', sets: 3, weightRange: [28, 36], repsRange: [10, 12] },
                { name: 'シーテッドロウ', muscleGroup: '背中', sets: 3, weightRange: [40, 50], repsRange: [12, 15] },
                { name: 'バーベルカール', muscleGroup: '腕', sets: 3, weightRange: [20, 24], repsRange: [10, 12] },
                { name: 'ハンマーカール', muscleGroup: '腕', sets: 3, weightRange: [12, 16], repsRange: [12, 15] }
            ]
        },
        legs: { // 脚・腹筋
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
    
    // 週のスケジュール（月・水・金）
    const weeklySchedule = ['push', 'pull', 'legs'];
    
    let recordCount = 0;
    
    // 過去30日分のデータを生成
    for (let day = daysToGenerate; day >= 0; day--) {
        const date = new Date(today);
        date.setDate(date.getDate() - day);
        const dateStr = date.toISOString().split('T')[0];
        const dayOfWeek = date.getDay(); // 0=日曜, 1=月曜, ...
        
        // 月・水・金にトレーニング（1=月, 3=水, 5=金）
        if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) {
            // 週の中での位置を計算
            const weekPosition = dayOfWeek === 1 ? 0 : dayOfWeek === 3 ? 1 : 2;
            const programType = weeklySchedule[weekPosition];
            const program = trainingPrograms[programType];
            
            console.log(`📅 ${dateStr} (${programType.toUpperCase()}) のデータを生成中...`);
            
            // 各種目のセットを記録
            for (const exercise of program.exercises) {
                // 徐々に重量が増えるように（進捗を表現）
                const progressFactor = 1 + (daysToGenerate - day) / daysToGenerate * 0.15; // 最大15%増加
                
                for (let set = 1; set <= exercise.sets; set++) {
                    // 重量: セットが進むにつれて少し減る
                    const weightReduction = (set - 1) * 0.05; // セットごとに5%減
                    const baseWeight = exercise.weightRange[0] + 
                        Math.random() * (exercise.weightRange[1] - exercise.weightRange[0]);
                    const weight = Math.round(baseWeight * progressFactor * (1 - weightReduction));
                    
                    // 回数: セットが進むにつれて少し減る
                    const repsReduction = (set - 1) * 1; // セットごとに1回減
                    const baseReps = exercise.repsRange[0] + 
                        Math.floor(Math.random() * (exercise.repsRange[1] - exercise.repsRange[0] + 1));
                    const reps = Math.max(exercise.repsRange[0], baseReps - repsReduction);
                    
                    // データを投入
                    const training = {
                        date: dateStr,
                        muscleGroup: exercise.muscleGroup,
                        exerciseName: exercise.name,
                        setNumber: set,
                        weight: weight,
                        reps: reps,
                        memo: set === 1 ? `調子良好！` : '',
                        userId: userId // 開発者IDを追加
                    };
                    
                    await db.addTraining(training);
                    recordCount++;
                }
            }
        }
    }
    
    // 身体データも追加（週1回測定）
    console.log('📏 身体データを投入中...');
    let bodyDataCount = 0;
    for (let week = 4; week >= 0; week--) {
        const date = new Date(today);
        date.setDate(date.getDate() - week * 7);
        const dateStr = date.toISOString().split('T')[0];
        
        // 徐々に体重が減り、筋肉が増える想定
        const weight = 70 - week * 0.3; // 4週間で1.2kg減
        
        await db.addBodyData({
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
    console.log(`🔄 ページを更新して確認してください`);
    
    // UIを更新
    await app.loadRecordsList();
    await app.updateStatistics();
    app.showToast(`サンプルデータを${recordCount}件登録しました！`);
}

// データ削除関数も追加
async function clearSampleData() {
    if (confirm('サンプルデータを全て削除しますか？')) {
        await app.db.clearAllData();
        await app.loadRecordsList();
        await app.updateStatistics();
        console.log('🗑️ サンプルデータを削除しました');
        app.showToast('サンプルデータを削除しました');
    }
}

console.log('💡 サンプルデータを投入するには、以下を実行してください:');
console.log('   seedTrainingData()');
console.log('');
console.log('💡 サンプルデータを削除するには、以下を実行してください:');
console.log('   clearSampleData()');

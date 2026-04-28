// グローバル状態
let formData = {};
let freeTextCount = 0;

document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    attachEventListeners();
});

function initializeForm() {
    const hostCount = parseInt(document.getElementById('host_count').value) || 1;
    generateHostSections(hostCount);
}

function attachEventListeners() {
    document.getElementById('host_count').addEventListener('change', function() {
        const newCount = parseInt(this.value) || 1;
        generateHostSections(newCount);
    });

    document.getElementById('btnClear').addEventListener('click', clearForm);
    document.getElementById('btnGenerate').addEventListener('click', handleGenerate);

    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn-add-text')) {
            addFreeTextField(e.target);
        }
        if (e.target.classList.contains('btn-remove-text')) {
            removeFreeTextField(e.target);
        }
    });
}

function generateHostSections(count) {
    const container = document.getElementById('host_sections_container');
    
    // 既存のセクション数を取得
    const existingSections = container.querySelectorAll('[id^="host_section_"]');
    const currentCount = existingSections.length;

    // ホスト数が減った場合は、余分なセクションを削除
    if (count < currentCount) {
        for (let i = count + 1; i <= currentCount; i++) {
            const section = document.getElementById(`host_section_${i}`);
            if (section) {
                section.remove();
            }
        }
    }
    // ホスト数が増えた場合は、新しいセクションを追加
    else if (count > currentCount) {
        for (let i = currentCount + 1; i <= count; i++) {
            const hostSection = document.createElement('fieldset');
            hostSection.className = 'form-section';
            hostSection.id = `host_section_${i}`;
            hostSection.innerHTML = `
                <legend>ホスト${i}情報</legend>
                
                <div class="form-row">
                    <label class="form-label" for="host_name_${i}"><span class="required">*</span> ホスト名</label>
                    <input type="text" id="host_name_${i}" name="host_name" class="form-input" required autocomplete="off">
                </div>
                
                <div class="form-row">
                    <label class="form-label" for="place_name_${i}"><span class="required">*</span> 拠点名</label>
                    <input type="text" id="place_name_${i}" name="place_name" class="form-input" required autocomplete="off">
                </div>
                
                <div class="form-row">
                    <label class="form-label" for="start_time_${i}"><span class="required">*</span> 発生日時</label>
                    <input type="text" id="start_time_${i}" name="start_time" class="form-input" placeholder="yyyy-mm-dd hh:mm:ss" required autocomplete="off">
                </div>
                
                <div class="form-row">
                    <label class="form-label" for="recovery_time_${i}">復旧時間（任意）</label>
                    <input type="text" id="recovery_time_${i}" name="recovery_time" class="form-input" placeholder="yyyy-mm-dd hh:mm:ss" autocomplete="off">
                </div>
                
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #bdc3c7;">
                
                <div class="form-row">
                    <label class="form-label">検知内容</label>
                    <div class="checkbox-group">
                        <label><input type="checkbox" name="detect_Ping failed" data-host="${i}" autocomplete="off"> Ping failed</label>
                        <label><input type="checkbox" name="detect_Ping OK" data-host="${i}" autocomplete="off"> Ping OK</label>
                        <label><input type="checkbox" name="detect_coldstart" data-host="${i}" autocomplete="off"> coldstart</label>
                        <label><input type="checkbox" name="detect_LinkDown" class="detect_linkdown_${i}" data-host="${i}" autocomplete="off"> LinkDown</label>
                        <label><input type="checkbox" name="detect_LinkUp" class="detect_linkup_${i}" data-host="${i}" autocomplete="off"> LinkUp</label>
                        <label><input type="checkbox" name="detect_other" class="detect_other_${i}" data-host="${i}" autocomplete="off"> その他</label>
                    </div>
                </div>
                
                <div id="link_if_container_${i}" class="form-row hidden">
                    <label class="form-label" for="link_if_name_${i}">IF名（「、」区切りで複数入力）</label>
                    <input type="text" id="link_if_name_${i}" name="link_if_name" class="form-input" autocomplete="off">
                </div>
                
                <div id="free_text_container_wrapper_${i}" class="form-row hidden">
                    <label class="form-label">詳細（任意）</label>
                    <div id="free_text_container_${i}" class="free-text-container">
                        <div class="free-text-item">
                            <textarea name="free_text" class="form-textarea" placeholder="詳細情報を入力してください" autocomplete="off"></textarea>
                            <button type="button" class="btn-add-text">＋</button>
                        </div>
                    </div>
                </div>
                
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #bdc3c7;">
                
                <div class="form-row">
                    <label class="form-label">現状</label>
                    <div class="radio-group">
                        <label><input type="radio" name="status_${i}" value="継続" data-host="${i}" checked autocomplete="off"> 継続</label>
                        <label><input type="radio" name="status_${i}" value="復旧" data-host="${i}" autocomplete="off"> 復旧</label>
                        <label><input type="radio" name="status_${i}" value="アラート上復旧" data-host="${i}" autocomplete="off"> アラート上復旧</label>
                        <label><input type="radio" name="status_${i}" value="収束" data-host="${i}" autocomplete="off"> 収束</label>
                        <label><input type="radio" name="status_${i}" value="その他" data-host="${i}" autocomplete="off"> その他</label>
                    </div>
                </div>
                
                <div id="status_other_container_${i}" class="form-row hidden">
                    <label class="form-label" for="status_other_${i}">その他内容</label>
                    <textarea id="status_other_${i}" name="status_other" class="form-textarea" autocomplete="off"></textarea>
                </div>
                
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #bdc3c7;">
                
                <div class="form-row">
    		    <label class="form-label">リモート調査</label>
    		    <div class="radio-group">
       			<label><input type="radio" name="remote_status_${i}" value="有（終話後に調査）" data-host="${i}" checked autocomplete="off"> 有（終話後に調査）</label>
        		<label><input type="radio" name="remote_status_${i}" value="結果報告（異常有り）" data-host="${i}" autocomplete="off"> 結果報告（異常有り）</label>
        		<label><input type="radio" name="remote_status_${i}" value="結果報告（異常無し）" data-host="${i}" autocomplete="off"> 結果報告（異常無し）</label>
        		<label><input type="radio" name="remote_status_${i}" value="調査無し" data-host="${i}" autocomplete="off"> 調査無し</label>
    		     </div>
		</div>
                
                <div id="remote_result_container_${i}" class="form-row hidden">
                    <label class="form-label" for="remote_result_${i}">調査結果</label>
                    <textarea id="remote_result_${i}" name="remote_result" class="form-textarea" autocomplete="off"></textarea>
                </div>
            `;

            container.appendChild(hostSection);

            // イベントリスナーをセット
	    // Link系
	document.querySelector(`#host_section_${i} input[name="detect_LinkDown"]`)
	    .addEventListener('change', () => toggleLinkIfInput(i));

	document.querySelector(`#host_section_${i} input[name="detect_LinkUp"]`)
    	.addEventListener('change', () => toggleLinkIfInput(i));

	// ★ 追加：その他チェックボックスのイベントリスナー
	document.querySelector(`#host_section_${i} input[name="detect_other"]`)
	    .addEventListener('change', () => toggleDetectOther(i));

	// ステータス
	document.querySelectorAll(`#host_section_${i} input[name="status_${i}"]`)
            .forEach(radio => {
                radio.addEventListener('change', () => toggleStatusOther(i));
    	    });

	// リモート調査
	document.querySelectorAll(`#host_section_${i} input[name="remote_status_${i}"]`)
    	    .forEach(radio => {
        	radio.addEventListener('change', () => toggleRemoteResult(i));
    	    });
        }
    }
}

function toggleLinkIfInput(hostIndex) {
    const linkDown = document.querySelector(`#host_section_${hostIndex} input[name="detect_LinkDown"]`).checked;
    const linkUp = document.querySelector(`#host_section_${hostIndex} input[name="detect_LinkUp"]`).checked;
    const container = document.getElementById(`link_if_container_${hostIndex}`);
    const linkIfInput = document.getElementById(`link_if_name_${hostIndex}`);

    if (linkDown || linkUp) {
        container.classList.remove('hidden');
        // ★ 修正：required 属性を追加（必須入力にする）
        linkIfInput.setAttribute('required', '');
        // ★ 追加：required の視覚的表示のため、ラベルに * を付ける
        const label = container.querySelector('label');
        if (label && !label.innerHTML.includes('<span class="required">*</span>')) {
            label.innerHTML = '<span class="required">*</span> ' + label.innerHTML.replace(/^\s*/, '');
        }
    } else {
        container.classList.add('hidden');
        // ★ 修正：required 属性を削除
        linkIfInput.removeAttribute('required');
        // ★ 追加：ラベルから * を削除
        const label = container.querySelector('label');
        if (label) {
            label.innerHTML = label.innerHTML.replace(/<span class="required">\*<\/span>\s*/, '');
        }
        linkIfInput.value = '';
    }
}

// ★ 修正：その他チェックボックスの表示/非表示をトグルする関数
function toggleDetectOther(hostIndex) {
    const detectOther = document.querySelector(`#host_section_${hostIndex} input[name="detect_other"]`).checked;
    const freeTextContainer = document.getElementById(`free_text_container_wrapper_${hostIndex}`);

    if (detectOther) {
        // その他がチェックされたら、詳細（任意）を表示
        freeTextContainer.classList.remove('hidden');
    } else {
        // その他がチェックされていなかったら、詳細（任意）を非表示
        freeTextContainer.classList.add('hidden');
    }
}

function toggleStatusOther(hostIndex) {
    const selected = document.querySelector(`#host_section_${hostIndex} input[name="status_${hostIndex}"]:checked`);
    const container = document.getElementById(`status_other_container_${hostIndex}`);
    const textarea = document.getElementById(`status_other_${hostIndex}`);

    if (selected && selected.value === 'その他') {
        container.classList.remove('hidden');
        textarea.removeAttribute('disabled');
    } else {
        container.classList.add('hidden');
        textarea.setAttribute('disabled', '');
        textarea.value = '';
    }
}

function toggleRemoteResult(hostIndex) {
    const selected = document.querySelector(
        `#host_section_${hostIndex} input[name="remote_status_${hostIndex}"]:checked`
    );

    const container = document.getElementById(`remote_result_container_${hostIndex}`);
    const textarea = document.getElementById(`remote_result_${hostIndex}`);

    if (selected && selected.value === '結果報告（異常有り）') {
        container.classList.remove('hidden');
        textarea.removeAttribute('disabled');
    } else {
        container.classList.add('hidden');
        textarea.setAttribute('disabled', '');
        textarea.value = '';
    }
}

function addFreeTextField(button) {
    const item = button.closest('.free-text-item');
    const container = item.parentElement;
    const items = container.querySelectorAll('.free-text-item');

    if (items.length >= 4) return;

    const newItem = document.createElement('div');
    newItem.className = 'free-text-item';
    newItem.innerHTML = `
        <textarea name="free_text" class="form-textarea" placeholder="詳細情報を入力してください" autocomplete="off"></textarea>
        <button type="button" class="btn-remove-text">－</button>
    `;

    button.remove();

    const newAddBtn = document.createElement('button');
    newAddBtn.type = 'button';
    newAddBtn.className = 'btn-add-text';
    newAddBtn.textContent = '＋';
    newItem.appendChild(newAddBtn);

    container.appendChild(newItem);
    
    // ★ 追加：コンテナの幅を広げる
    container.style.width = '100%';
}

function removeFreeTextField(button) {
    const item = button.closest('.free-text-item');
    const container = item.parentElement;
    const items = container.querySelectorAll('.free-text-item');

    if (items.length === 1) return;

    const addBtn = item.querySelector('.btn-add-text');

    if (addBtn) {
        const prevItem = item.previousElementSibling;
        if (prevItem) {
            const prevAddBtn = prevItem.querySelector('.btn-add-text');
            if (prevAddBtn) prevAddBtn.remove();
            prevItem.appendChild(addBtn);
        }
    }

    item.remove();
}

function collectFormData() {
    const hostCount = parseInt(document.getElementById('host_count').value) || 1;
    const data = {
        person_name: document.getElementById('person_name').value,
        current_user: document.querySelector('.user-info')?.textContent.replace('実行ユーザー：', '') || 'ユーザー',
        phone_type: document.querySelector('input[name="phone_type"]:checked')?.value || '',
        hosts: []
    };

    data['work_info'] = document.querySelector(
    	'input[name="work_info"]:checked'
    )?.value || '作業無し';

    for (let i = 1; i <= hostCount; i++) {
        const hostData = {};

        hostData['host_name'] = document.getElementById(`host_name_${i}`).value;
        hostData['place_name'] = document.getElementById(`place_name_${i}`).value;

        const startTime = document.getElementById(`start_time_${i}`).value;
        // ★ 修正：startTime が存在する場合のみ追加
        if (startTime && startTime.trim()) {
            hostData['start_time'] = startTime;
        }

        const recoveryTime = document.getElementById(`recovery_time_${i}`).value;
        if (recoveryTime && recoveryTime.trim()) {
            hostData['recovery_time'] = recoveryTime;
        }
        hostData['detect_Ping failed'] = document.querySelector(`#host_section_${i} input[name="detect_Ping failed"]`)?.checked || false;
        hostData['detect_Ping OK'] = document.querySelector(`#host_section_${i} input[name="detect_Ping OK"]`)?.checked || false;
        hostData['detect_coldstart'] = document.querySelector(`#host_section_${i} input[name="detect_coldstart"]`)?.checked || false;
        hostData['detect_LinkDown'] = document.querySelector(`#host_section_${i} input[name="detect_LinkDown"]`)?.checked || false;
        hostData['detect_LinkUp'] = document.querySelector(`#host_section_${i} input[name="detect_LinkUp"]`)?.checked || false;
        hostData['link_if_name'] = document.getElementById(`link_if_name_${i}`)?.value || '';
        
        // ★ 修正：detect_other を追加（detect_other_detail は削除）
        hostData['detect_other'] = document.querySelector(`#host_section_${i} input[name="detect_other"]`)?.checked || false;

        const freeTexts = [];
        document.querySelectorAll(`#free_text_container_${i} textarea[name="free_text"]`).forEach(textarea => {
            if (textarea.value.trim()) {
                freeTexts.push(textarea.value.trim());
            }
        });
        hostData['free_text_list'] = freeTexts;

        hostData['status'] = document.querySelector(`#host_section_${i} input[name="status_${i}"]:checked`)?.value || '';
        hostData['status_other'] = document.getElementById(`status_other_${i}`)?.value || '';

        const selectedRemote = document.querySelector(
            `#host_section_${i} input[name="remote_status_${i}"]:checked`
        )?.value || '';

        hostData['remote_status'] = selectedRemote;

        if (selectedRemote === '結果報告（異常有り）') {
            hostData['remote_result'] = document.getElementById(`remote_result_${i}`)?.value || '';
        } else {
            hostData['remote_result'] = '';
        }

        data.hosts.push(hostData);
    }

    return data;
}

async function validateForm() {
    const data = collectFormData();
    const errors = [];
    
    // 電話種別チェック
    const phoneType = document.querySelector('input[name="phone_type"]:checked')?.value;
    if (!phoneType) {
        errors.push("電話種別を選択してください");
    }
    
    // 担当者名チェック
    const personName = document.getElementById('person_name').value.trim();
    if (!personName) {
        errors.push("担当者名を入力してください");
    }
    
    // ホスト情報チェック
    const hostCount = parseInt(document.getElementById('host_count').value) || 1;
    for (let i = 1; i <= hostCount; i++) {
        const hostName = document.getElementById(`host_name_${i}`).value.trim();
        const placeName = document.getElementById(`place_name_${i}`).value.trim();
        const startTime = document.getElementById(`start_time_${i}`).value.trim();
        
        if (!hostName) {
            errors.push(`ホスト${i} - ホスト名を入力してください`);
        }
        
        if (!placeName) {
            errors.push(`ホスト${i} - 拠点名を入力してください`);
        }
        
        if (!startTime) {
            errors.push(`ホスト${i} - 発生日時を入力してください`);
        }
        
        // ★ 追加：LinkDown または LinkUp が選択されている場合、IF名を必須にする
        const linkDown = document.querySelector(`#host_section_${i} input[name="detect_LinkDown"]`)?.checked || false;
        const linkUp = document.querySelector(`#host_section_${i} input[name="detect_LinkUp"]`)?.checked || false;
        
        if (linkDown || linkUp) {
            const linkIfName = document.getElementById(`link_if_name_${i}`).value.trim();
            if (!linkIfName) {
                errors.push(`ホスト${i} - IF名を入力してください`);
            }
        }
    }
    
    // エラーがある場合は表示
    if (errors.length > 0) {
        showErrorModal(errors);
        return false;
    }
    
    return true;
}

async function handleGenerate() {

    if (!await validateForm()) return;
    
    const data = collectFormData();
    
    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        if (result.success) {
            localStorage.setItem('template', result.template);
            localStorage.setItem('hosts_data', JSON.stringify(data.hosts));
            localStorage.setItem('work_info', data.work_info);
            localStorage.setItem('current_user', data.current_user);
            
            // ★ 修正：自動保存を実行
            await autoSaveTemplate(result.template, data);
            
            // ★ 修正：プレビューウィンドウを前面に出す
            const previewWindow = window.open('/preview', 'preview', 'width=1200,height=800');
            
            if (previewWindow) {
                // プレビューウィンドウにフォーカスを当てる
                previewWindow.focus();
                
                // 念のため、複数回フォーカスを当てる（一部ブラウザ対応）
                setTimeout(() => {
                    previewWindow.focus();
                }, 100);
            }
        }
    } catch (error) {
        console.error(error);
    }
}

// ★ 修正：自動保存関数
async function autoSaveTemplate(template, data) {
    try {
        console.log('Auto-save starting...');
        
        // ★ 修正：ファイル名を生成
        const now = new Date();
        const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
        
        // ホスト名を取得（複数ホストの場合は最初のホストを使用）
        let hostName = 'unknown';
        if (data.hosts && data.hosts.length > 0) {
            hostName = data.hosts[0].host_name || 'unknown';
        }
        
        // ユーザー名を取得
        const userName = data.current_user || 'user';
        
        // ファイル名を生成
        const filename = `${timestamp}_{${hostName}}_{${userName}}.txt`;
        
        console.log('Filename:', filename);
        console.log('Template length:', template.length);
        
        const response = await fetch('/api/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: template,
                filename: filename,
                folder: 'outputs'
            })
        });
        
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('Save result:', result);
        
        if (result.success) {
            console.log('Auto-saved:', result.filepath);
        } else {
            console.error('Auto-save failed:', result.error);
        }
    } catch (error) {
        console.error('Auto-save error:', error);
    }
}

function clearForm() {
    if (!confirm('すべての入力をクリアしますか？')) return;

    const form = document.getElementById('mainForm');
    form.reset();

    const hostCountInput = document.getElementById('host_count');
    hostCountInput.value = 1;

    const container = document.getElementById('host_sections_container');
    container.innerHTML = '';

    generateHostSections(1);

    freeTextCount = 0;
}

function showErrorModal(errors) {
    const modal = document.getElementById('errorModal');
    const errorList = document.getElementById('errorList');

    errorList.innerHTML = '';
    errors.forEach(error => {
        const li = document.createElement('li');
        li.textContent = error;
        errorList.appendChild(li);
    });

    modal.classList.remove('hidden');
}

function closeErrorModal() {
    document.getElementById('errorModal').classList.add('hidden');
}

document.addEventListener('click', function(e) {
    const modal = document.getElementById('errorModal');
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

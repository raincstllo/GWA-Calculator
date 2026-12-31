let isWeighted = true;

function askWeighted() {
    const count = parseInt(document.getElementById('subjectCount').value);
    const form = document.getElementById('subjectsForm');
    form.innerHTML = '';
    document.getElementById('result').innerHTML = '';
    document.getElementById('gwaGoalSection').style.display = 'none';
    document.getElementById('weightedQuestion').style.display = 'none';
    if (isNaN(count) || count < 1) {
        form.innerHTML += `
            <div>
                <p>Please enter a valid number of subjects.</p>
            </div>
        `;
        return;
    }
    document.getElementById('weightedQuestion').style.display = 'flex';
}

function chooseWeighted(weighted) {
    isWeighted = weighted;
    document.getElementById('result').innerHTML = '';
    generateSubjectInputs();
}

function generateSubjectInputs() {
    const count = parseInt(document.getElementById('subjectCount').value);
    const form = document.getElementById('subjectsForm');
    form.innerHTML = '';
    document.getElementById('gwaGoalSection').style.display = 'none';
    if (isNaN(count) || count < 1) {
        form.innerHTML += `
            <div>
                <p>Please enter a valid number of subjects.</p>
            </div>
        `;
        return;
    } else {
        let tableHTML = `
        <div class="note">
            <p>Note: For subjects that you want to calculate the minimum grade for, leave the grade field blank.</p>
        </div>
        <table>
            <tr>
                <th>Subject Name</th>
                ${isWeighted ? '<th>Units</th>' : ''}
                <th>Grade</th>
            </tr>
        `;
        for (let i = 1; i <= count; i++) {
            tableHTML += `
                <tr>
                    <td><input placeholder="Subject" type="text" name="name${i}"></td>
                    ${isWeighted ? `<td><input placeholder="Units" type="number" name="units${i}" min="1" required></td>` : ''}
                    <td><input placeholder="Grade" type="number" name="grade${i}" min="65" max="100"></td>
                </tr>
            `;
        }
        tableHTML += `</table>`;
        form.innerHTML = tableHTML;
        document.getElementById('gwaGoalSection').style.display = 'flex';
    }
}

function calculateMinimum() {
    const form = document.getElementById('subjectsForm');
    let totalUnits = 0, totalWeighted = 0, totalBlankUnits = 0, blankSubjects = [];
    const count = parseInt(document.getElementById('subjectCount').value);

    // Unweighted grades count every subject equally, as if each had 1 unit.
    const getUnits = (i) => isWeighted ? parseFloat(form.elements[`units${i}`].value) : 1;

    if (isWeighted) {
        for (let i = 1; i <= count; i++) {
            const units = getUnits(i);
            if (isNaN(units) || units < 1) {
                document.getElementById('result').innerHTML = `<span style="color:red;">Units cannot be blank or less than 1 for any subject.</span>`;
                return;
            }
        }
    }

    for (let i = 1; i <= count; i++) {
        const gradeInput = form.elements[`grade${i}`].value;
        if (gradeInput !== "") {
            const grade = parseFloat(gradeInput);
            if (isNaN(grade) || grade < 65 || grade > 100) {
                document.getElementById('result').innerHTML = `<span style="color:red;">Grades can only be either 65-100 or blank for the ones that need to be calculated.</span>`;
                return;
            }
        }
    }

    for (let i = 1; i <= count; i++) {
        const units = getUnits(i);
        const gradeInput = form.elements[`grade${i}`].value;
        if (gradeInput === "") {
            totalBlankUnits += units;
            blankSubjects.push(i);
        } else {
            const grade = parseFloat(gradeInput);
            totalUnits += units;
            totalWeighted += units * grade;
        }
    }

    if (totalBlankUnits === 0) {
        document.getElementById('result').innerHTML = `<span style="color:red;">Please leave at least one grade blank to calculate the minimum needed for those subjects.</span>`;
        return;
    }

    const gwaGoal = parseFloat(document.getElementById('gwaGoal').value);
    if (isNaN(gwaGoal) || gwaGoal < 75 || gwaGoal > 100) {
        document.getElementById('result').innerHTML = `<span style="color:red;">Please enter a valid GWA goal between 75 and 100.</span>`;
        return;
    }

    const totalAllUnits = totalUnits + totalBlankUnits;
    const neededTotal = gwaGoal * totalAllUnits;
    const neededGrade = (neededTotal - totalWeighted) / totalBlankUnits;

    let resultText = '';
    if (neededGrade < 65) {
        resultText = `You're safe! You can literally get <b>${neededGrade.toFixed(2)}</b> (which technically isn't even possible) in each of the remaining subject(s) and you'll still get the GWA you want.`;
    } else if (neededGrade > 100) {
        if (gwaGoal == 75) {
            resultText = `Sorry, you only aim to pass but literally need a grade of <b>${neededGrade.toFixed(2)}</b> in each of the remaining blank subject(s), which isn't even possible, so that you can get the GWA you want.`;
        }
        else {
            resultText = `You need a <b>${neededGrade.toFixed(2)}</b> in each of the remaining blank subject(s), which isn't even possible, so that you can get the GWA you want. You can still lower your GWA goal.`;
        }
    } else {
        resultText = `You need at least <b>${neededGrade.toFixed(2)}</b> in each of the remaining blank subject(s) to reach your GWA goal.`;
    }
    document.getElementById('result').innerHTML = resultText;
}
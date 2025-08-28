const fs = require('fs');

class ShamirSecretSharing {
    // Convert number from any base to decimal
    static baseToDecimal(value, base) {
        let result = 0;
        const digits = value.toString();
        
        for (let i = 0; i < digits.length; i++) {
            const digit = digits[i];
            let digitValue;
            
            if (digit >= '0' && digit <= '9') {
                digitValue = parseInt(digit);
            } else {
                digitValue = digit.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0) + 10;
            }
            
            result = result * base + digitValue;
        }
        
        return result;
    }

    // Lagrange interpolation to find f(0)
    static lagrangeInterpolation(points) {
        let result = 0;
        const k = points.length;
        
        for (let i = 0; i < k; i++) {
            let li = 1;
            
            for (let j = 0; j < k; j++) {
                if (i !== j) {
                    li *= (0 - points[j].x) / (points[i].x - points[j].x);
                }
            }
            
            result += points[i].y * li;
        }
        
        return Math.round(result);
    }

    // Main function to find secret
    static findSecret(filename) {
        try {
            // 1. Read the Test Case from JSON file
            const jsonData = fs.readFileSync(filename, 'utf8');
            const data = JSON.parse(jsonData);
            
            const n = data.keys.n;
            const k = data.keys.k;
            
            console.log(`Reading ${filename}:`);
            console.log(`n = ${n}, k = ${k}\n`);
            
            // 2. Decode the Y Values
            const points = [];
            
            for (let i = 1; i <= n; i++) {
                if (data[i.toString()]) {
                    const x = i;
                    const base = parseInt(data[i.toString()].base);
                    const encodedValue = data[i.toString()].value;
                    
                    const y = this.baseToDecimal(encodedValue, base);
                    points.push({ x: x, y: y });
                    
                    console.log(`Root ${i}: (${x}, ${y}) - decoded "${encodedValue}" from base ${base}`);
                }
            }
            
            // 3. Find the Secret using first k points
            const selectedPoints = points.slice(0, k);
            const secret = this.lagrangeInterpolation(selectedPoints);
            
            console.log(`\nUsing ${k} points for Lagrange interpolation:`);
            selectedPoints.forEach(point => console.log(`  (${point.x}, ${point.y})`));
            
            return secret;
            
        } catch (error) {
            console.error(`Error: ${error.message}`);
            return null;
        }
    }
}

// Create test case files
const testCase1 = {
    "keys": { "n": 4, "k": 3 },
    "1": { "base": "10", "value": "4" },
    "2": { "base": "2", "value": "111" },
    "3": { "base": "10", "value": "12" },
    "6": { "base": "4", "value": "213" }
};

const testCase2 = {
    "keys": { "n": 10, "k": 7 },
    "1": { "base": "6", "value": "13444211440455345511" },
    "2": { "base": "15", "value": "aed7015a346d63" },
    "3": { "base": "15", "value": "6aeeb69631c227c" },
    "4": { "base": "16", "value": "e1b5e05623d881f" },
    "5": { "base": "8", "value": "316034514573652620673" },
    "6": { "base": "3", "value": "2122212201122002221120200210011020220200" },
    "7": { "base": "3", "value": "20120221122211000100210021102001201112121" },
    "8": { "base": "6", "value": "20220554335330240002224253" },
    "9": { "base": "12", "value": "45153788322a1255483" },
    "10": { "base": "7", "value": "1101613130313526312514143" }
};

// Save test cases to files
fs.writeFileSync('input1.json', JSON.stringify(testCase1, null, 2));
fs.writeFileSync('input2.json', JSON.stringify(testCase2, null, 2));

// Solve both test cases
console.log("=" * 60);
console.log("TEST CASE 1");
console.log("=" * 60);
const secret1 = ShamirSecretSharing.findSecret('input1.json');
console.log(`\n🔑 SECRET: ${secret1}\n`);

console.log("=" * 60);
console.log("TEST CASE 2");
console.log("=" * 60);
const secret2 = ShamirSecretSharing.findSecret('input2.json');
console.log(`\n🔑 SECRET: ${secret2}\n`);

// Output summary
console.log("RESULTS SUMMARY:");
console.log(`Test Case 1 Secret: ${secret1}`);
console.log(`Test Case 2 Secret: ${secret2}`);

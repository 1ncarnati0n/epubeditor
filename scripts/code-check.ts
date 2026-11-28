// npx vite-node scripts/code-check.ts — looksLikeCode 회귀 확인
import { looksLikeCode as c } from '../src/lib/code';
const yes = [
	'<code>npm install</code>',
	'$ pip install torch',
	'import numpy as np',
	'def train(model, data):',
	'for (int i = 0; i &lt; n; i++) {',
	'x = torch.zeros((3, 4))',
	'}',
	'model.fit(X_train, y_train, epochs=10)'
];
const no = [
	'This is a sentence about training models.',
	'In Chapter 3 (see Figure 3-1), we train the model.',
	'Return to the previous section.',
	'모델을 학습시킨다.',
	'The function f(x) = x² is convex, as shown below.'
];
for (const s of yes) if (!c('p', s)) throw new Error('should be code: ' + s);
for (const s of no) if (c('p', s)) throw new Error('should be prose: ' + s);
if (c('h2', '<code>x</code>')) throw new Error('only p');
console.log('code-check OK');

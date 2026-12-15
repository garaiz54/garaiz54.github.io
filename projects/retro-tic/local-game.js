// Portfolio local adaptation. Winner function retained from the original server.
function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  return board.every(cell => cell !== "") ? "draw" : null;
}
const board=document.getElementById('board'),status=document.getElementById('status');let cells,turn,result;const buttons=Array.from({length:9},(_,i)=>{const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>{if(result||cells[i])return;cells[i]=turn;result=checkWinner(cells);if(!result)turn=turn==='X'?'O':'X';render();});board.append(b);return b;});function render(){buttons.forEach((b,i)=>{b.textContent=cells[i];b.dataset.mark=cells[i];b.disabled=!!result||!!cells[i];b.setAttribute('aria-label',`Row ${Math.floor(i/3)+1}, column ${i%3+1}: ${cells[i]||'empty'}`);});status.textContent=result==='draw'?'Draw!':result?`Winner: ${result}`:`Turn: ${turn}`;}function reset(){cells=Array(9).fill('');turn='X';result=null;render();}document.getElementById('resetBtn').onclick=reset;reset();
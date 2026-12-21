// Suppress repeated detections of the same car and distant traffic. Keep
// distinct cars in screen order so the numbers also make sense on a phone.
export function subject(boxes, width, height) {
  const area = b => b.width * b.height;
  const cars = boxes.filter(b => b.score >= .35 && b.width > 0 && b.height > 0)
    .sort((a,b) => area(b) - area(a));
  const main = cars[0];
  if (!main) return { error: 'We couldn’t spot a car. Choose a clear exterior photo.' };
  const distinct = [main];
  for (const b of cars.slice(1)) {
    if (area(b) < Math.max(area(main) * .17, width * height * .025)) break;
    if (!distinct.some(a => {
      const dx = Math.min(a.x+a.width, b.x+b.width) - Math.max(a.x,b.x);
      const dy = Math.min(a.y+a.height, b.y+b.height) - Math.max(a.y,b.y);
      return dx > 0 && dy > 0 && dx*dy >= .75*area(b);
    })) distinct.push(b);
  }
  if (distinct.length > 1) return { choices: distinct.sort((a,b) => a.x-b.x || a.y-b.y) };
  const error = framingError(main, width, height);
  return error ? { error } : { box: main };
}

export function framingError(box, width, height, picking = false) {
  const { x, y, width: w, height: h } = box;
  if ((!picking && w*h < .07*width*height) || Math.max(w,h) < 260) {
    return 'The car is too far away. Try a closer photo with the whole car in view.';
  }
  const sides = [x/width, y/height, 1-(x+w)/width, 1-(y+h)/height];
  if (sides.filter(d => d <= .018).length >= 2 || w*h > .89*width*height) {
    return 'The car looks cropped. Leave a little space around the roof, wheels and both ends.';
  }
}

// Leave some scenery around the selected car, cutting padding at the gap
// between cars. Never cut into the chosen car to hide an overlapping one.
export function focusBox(box, cars, width, height) {
  const { x, y, width: w, height: h } = box;
  const pad = Math.max(w,h) * .14;
  let left = Math.max(0,x-pad), top = Math.max(0,y-pad);
  let right = Math.min(width,x+w+pad), bottom = Math.min(height,y+h+pad);
  for (const other of cars) {
    if (other === box) continue;
    if (other.y < y+h && other.y+other.height > y) {
      if (other.x >= x+w) right = Math.min(right,(x+w+other.x)/2);
      if (other.x+other.width <= x) left = Math.max(left,(x+other.x+other.width)/2);
    }
    if (other.x < x+w && other.x+other.width > x) {
      if (other.y >= y+h) bottom = Math.min(bottom,(y+h+other.y)/2);
      if (other.y+other.height <= y) top = Math.max(top,(y+other.y+other.height)/2);
    }
  }
  left = Math.floor(left);
  top = Math.floor(top);
  return { x:left, y:top, width:Math.ceil(right)-left, height:Math.ceil(bottom)-top };
}

// Measure detail at a consistent scale inside the car, not across the scene.
// Compare fine edges to broader gradients so soft lighting alone isn't blur.
export function sharpEnough({ data, width, height }) {
  const gray = new Float32Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = .299*data[i*4] + .587*data[i*4+1] + .114*data[i*4+2];
  }
  let detail = 0, contrast = 0, count = 0;
  const dx = Math.max(2, Math.round(width*.06)), dy = Math.max(2, Math.round(height*.06));
  for (let y = dy; y < height-dy; y++) {
    for (let x = dx; x < width-dx; x++) {
      const i = y*width+x;
      detail += (gray[i-1]+gray[i+1]+gray[i-width]+gray[i+width]-4*gray[i])**2;
      contrast += (gray[i-1]-gray[i+1])**2 + (gray[i-width]-gray[i+width])**2;
      count++;
    }
  }
  return count > 0 && detail > 18*count && detail > .065*contrast;
}

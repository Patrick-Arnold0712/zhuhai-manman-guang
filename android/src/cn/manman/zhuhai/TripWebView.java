package cn.manman.zhuhai;

import android.content.Context;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewTreeObserver;
import android.webkit.WebView;

/** Reports the space actually left below the native toolbar, including the keyboard. */
public final class TripWebView extends WebView {
 private final Handler viewportHandler = new Handler(Looper.getMainLooper());
 private final Rect visibleFrame = new Rect();
 private final int[] screenPosition = new int[2];
 private boolean pageReady, queued, disposed;
 private int lastWidth, lastHeight;
 private boolean lastKeyboard;
 private final Runnable update = () -> { queued = false; reportViewport(); };
 private final ViewTreeObserver.OnGlobalLayoutListener layout = this::queueViewport;

 public TripWebView(Context context) {
  super(context);
  setHorizontalScrollBarEnabled(false);
  getViewTreeObserver().addOnGlobalLayoutListener(layout);
 }
 public void pageReady() {
  pageReady = true;
  lastWidth = lastHeight = 0;
  queueViewport();
 }
 private void queueViewport() {
  if (!disposed && !queued) { queued = true; viewportHandler.postDelayed(update, 80); }
 }
 private void reportViewport() {
  if (disposed || !pageReady || getWidth() <= 0 || getHeight() <= 0) return;
  float density = getResources().getDisplayMetrics().density;
  getWindowVisibleDisplayFrame(visibleFrame);
  getLocationOnScreen(screenPosition);
  int available = getHeight();
  int visible = visibleFrame.bottom - screenPosition[1];
  if (visible >= 120 * density) available = Math.min(available, visible);
  int width = Math.round(getWidth() / density);
  int height = Math.round(available / density);
  boolean keyboard = getResources().getDisplayMetrics().heightPixels - visibleFrame.bottom > 120 * density;
  if (width < 200 || height < 120 || (width == lastWidth && height == lastHeight && keyboard == lastKeyboard)) return;
  lastWidth = width; lastHeight = height; lastKeyboard = keyboard;
  evaluateJavascript("window.onNativeViewport&&window.onNativeViewport({width:" + width + ",height:" + height + ",keyboard:" + keyboard + "})", null);
 }
 @Override protected void onSizeChanged(int w, int h, int oldw, int oldh) {
  super.onSizeChanged(w, h, oldw, oldh);
  // WebView construction can call this before the fields have been initialized.
  if (viewportHandler != null) queueViewport();
 }
 @Override protected void onScrollChanged(int left, int top, int oldLeft, int oldTop) {
  super.onScrollChanged(left, top, oldLeft, oldTop);
  if (left != 0) scrollTo(0, top);
 }
 @Override public void destroy() {
  disposed = true;
  viewportHandler.removeCallbacksAndMessages(null);
  if (getViewTreeObserver().isAlive()) getViewTreeObserver().removeOnGlobalLayoutListener(layout);
  super.destroy();
 }
}

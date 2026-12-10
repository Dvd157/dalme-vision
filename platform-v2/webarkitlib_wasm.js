/* @ts-self-types="./webarkitlib_wasm.d.ts" */

export class WasmARHandle {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmARHandleFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmarhandle_free(ptr, 0);
    }
    /**
     * @param {Uint8Array} frame
     * @param {number} width
     * @param {number} height
     * @returns {any}
     */
    detect_markers(frame, width, height) {
        const ptr0 = passArray8ToWasm0(frame, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmarhandle_detect_markers(this.__wbg_ptr, ptr0, len0, width, height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Get the current threshold used for binarization.
     * @returns {number}
     */
    get_threshold() {
        const ret = wasm.wasmarhandle_get_threshold(this.__wbg_ptr);
        return ret;
    }
    /**
     * @param {number} marker_idx
     * @param {number} width
     * @returns {any}
     */
    get_trans_mat(marker_idx, width) {
        const ret = wasm.wasmarhandle_get_trans_mat(this.__wbg_ptr, marker_idx, width);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * @param {string} patt_content
     * @returns {number}
     */
    load_pattern(patt_content) {
        const ptr0 = passStringToWasm0(patt_content, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmarhandle_load_pattern(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0];
    }
    /**
     * @param {Uint8Array} param_bytes
     */
    constructor(param_bytes) {
        const ptr0 = passArray8ToWasm0(param_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmarhandle_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0] >>> 0;
        WasmARHandleFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @param {boolean} debug
     */
    set_debug_mode(debug) {
        wasm.wasmarhandle_set_debug_mode(this.__wbg_ptr, debug);
    }
    /**
     * Set the matrix code type used for barcode detection.
     * Maps integer values to `ARMatrixCodeType` variants:
     * 3=3x3, 259=3x3Parity65, 515=3x3Hamming63,
     * 4=4x4, 772=4x4BCH1393, 1028=4x4BCH1355,
     * 5=5x5, 1285=5x5BCH22125, 1541=5x5BCH2277, 6=6x6.
     * @param {number} code_type
     */
    set_matrix_code_type(code_type) {
        wasm.wasmarhandle_set_matrix_code_type(this.__wbg_ptr, code_type);
    }
    /**
     * Set the pattern detection mode.
     * 0 = template matching colour (pattern markers),
     * 1 = template matching mono,
     * 2 = matrix code detection (barcode markers),
     * 3 = colour + matrix code,
     * 4 = mono + matrix code.
     * @param {number} mode
     */
    set_pattern_detection_mode(mode) {
        wasm.wasmarhandle_set_pattern_detection_mode(this.__wbg_ptr, mode);
    }
    /**
     * @param {number} thresh
     */
    set_threshold(thresh) {
        wasm.wasmarhandle_set_threshold(this.__wbg_ptr, thresh);
    }
    /**
     * @param {number} mode
     */
    set_threshold_mode(mode) {
        wasm.wasmarhandle_set_threshold_mode(this.__wbg_ptr, mode);
    }
}
if (Symbol.dispose) WasmARHandle.prototype[Symbol.dispose] = WasmARHandle.prototype.free;

/**
 * KPM (Keypoint Matching) detection handle — the WASM equivalent of
 * `simple_nft.rs` steps 3a + 4. Loads NFT reference data (`.fset3`) and
 * detects the marker's initial 3×4 pose in a query frame using the pure-Rust
 * [`RustFreakMatcher`].
 *
 * Pair with [`WasmNFTHandle`] for AR2 tracking: feed `detect()`'s pose into
 * [`WasmNFTHandle::set_initial_pose`].
 */
export class WasmKpmHandle {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmKpmHandleFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmkpmhandle_free(ptr, 0);
    }
    /**
     * Run KPM detection on an RGBA frame (`width * height * 4` bytes, e.g. a
     * canvas `ImageData.data` buffer).
     *
     * Returns `{ pose: number[12], page, error }` on a match, or `null` if no
     * marker was found.
     * @param {Uint8Array} rgba_bytes
     * @returns {any}
     */
    detect(rgba_bytes) {
        const ptr0 = passArray8ToWasm0(rgba_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmkpmhandle_detect(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Whether reference data has been loaded.
     * @returns {boolean}
     */
    is_loaded() {
        const ret = wasm.wasmkpmhandle_is_loaded(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Load NFT reference data from `.fset3` bytes (KPM reference keypoints).
     * All pages are remapped to page 0 (single-marker setup).
     * @param {Uint8Array} fset3_bytes
     */
    load_ref_data(fset3_bytes) {
        const ptr0 = passArray8ToWasm0(fset3_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmkpmhandle_load_ref_data(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Create a KPM detection handle.
     *
     * * `param_bytes` — `camera_para.dat` contents.
     * * `width` / `height` — query-frame size in pixels.
     * @param {Uint8Array} param_bytes
     * @param {number} width
     * @param {number} height
     */
    constructor(param_bytes, width, height) {
        const ptr0 = passArray8ToWasm0(param_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmkpmhandle_new(ptr0, len0, width, height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0] >>> 0;
        WasmKpmHandleFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
}
if (Symbol.dispose) WasmKpmHandle.prototype[Symbol.dispose] = WasmKpmHandle.prototype.free;

/**
 * WebAssembly handle for NFT (Natural Feature Tracking).
 *
 * This handle manages the AR2 tracking pipeline, which uses template
 * matching on image pyramids to refine an initial camera pose. The
 * initial pose can be provided from JavaScript (e.g. from a separate
 * KPM detection step or a prior frame).
 *
 * ## Usage from JavaScript
 *
 * ```js
 * const nft = new WasmNFTHandle(cameraParamBytes, width, height);
 * nft.load_nft_marker(isetBytes, fsetBytes);
 * nft.set_initial_pose(matrix12Floats);
 * const result = nft.track(rgbaFrame, width, height);
 * if (result.found) {
 *     // Use result.matrix (3x4 pose)
 * }
 * ```
 */
export class WasmNFTHandle {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmNFTHandleFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmnfthandle_free(ptr, 0);
    }
    /**
     * Get the current tracking continuity count.
     * @returns {number}
     */
    get_cont_num() {
        const ret = wasm.wasmnfthandle_get_cont_num(this.__wbg_ptr);
        return ret;
    }
    /**
     * Get the marker DPI from the loaded .iset data.
     * @returns {number}
     */
    get_marker_dpi() {
        const ret = wasm.wasmnfthandle_get_marker_dpi(this.__wbg_ptr);
        return ret;
    }
    /**
     * Get the marker height from the loaded .iset data.
     * @returns {number}
     */
    get_marker_height() {
        const ret = wasm.wasmnfthandle_get_marker_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Get the marker width from the loaded .iset data.
     * @returns {number}
     */
    get_marker_width() {
        const ret = wasm.wasmnfthandle_get_marker_width(this.__wbg_ptr);
        return ret;
    }
    /**
     * Check whether an NFT marker has been loaded.
     * @returns {boolean}
     */
    is_loaded() {
        const ret = wasm.wasmnfthandle_is_loaded(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Load an NFT marker from .iset and .fset binary data.
     *
     * This is the WASM equivalent of `ar2ReadSurfaceSet()` in the C API.
     * It internally loads both the image pyramid (.iset) and feature points
     * (.fset) and constructs the tracking surface set.
     *
     * # Arguments
     *
     * * `iset_bytes` — Contents of the `.iset` file (image pyramid).
     * * `fset_bytes` — Contents of the `.fset` file (feature points).
     * @param {Uint8Array} iset_bytes
     * @param {Uint8Array} fset_bytes
     */
    load_nft_marker(iset_bytes, fset_bytes) {
        const ptr0 = passArray8ToWasm0(iset_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(fset_bytes, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmnfthandle_load_nft_marker(this.__wbg_ptr, ptr0, len0, ptr1, len1);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Create a new NFT tracking handle.
     *
     * # Arguments
     *
     * * `param_bytes` — Camera parameter file contents (`camera_para.dat`).
     * * `width` — Camera frame width in pixels.
     * * `height` — Camera frame height in pixels.
     * @param {Uint8Array} param_bytes
     * @param {number} width
     * @param {number} height
     */
    constructor(param_bytes, width, height) {
        const ptr0 = passArray8ToWasm0(param_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmnfthandle_new(ptr0, len0, width, height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0] >>> 0;
        WasmNFTHandleFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Reset tracking state (forces re-detection).
     */
    reset_tracking() {
        wasm.wasmnfthandle_reset_tracking(this.__wbg_ptr);
    }
    /**
     * Set the initial camera pose for tracking.
     *
     * The pose is a 3×4 matrix provided as 12 floats in row-major order:
     * `[r00, r01, r02, tx, r10, r11, r12, ty, r20, r21, r22, tz]`
     *
     * This must be called before `track()` can succeed, typically using
     * a pose obtained from KPM detection.
     * @param {Float32Array} pose
     */
    set_initial_pose(pose) {
        const ptr0 = passArrayF32ToWasm0(pose, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmnfthandle_set_initial_pose(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Run one frame of AR2 tracking.
     *
     * # Arguments
     *
     * * `frame` — RGBA pixel data of the camera frame.
     * * `width` — Frame width in pixels.
     * * `height` — Frame height in pixels.
     *
     * # Returns
     *
     * An `NFTTrackingResult` with the tracking status and refined pose.
     * @param {Uint8Array} frame
     * @param {number} _width
     * @param {number} _height
     * @returns {any}
     */
    track(frame, _width, _height) {
        const ptr0 = passArray8ToWasm0(frame, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmnfthandle_track(this.__wbg_ptr, ptr0, len0, _width, _height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) WasmNFTHandle.prototype[Symbol.dispose] = WasmNFTHandle.prototype.free;

/**
 * Returns the current version string of the library.
 * @returns {string}
 */
export function get_version() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.get_version();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Initializes the panic hook for better Rust panic messages in the browser console.
 */
export function init_panic_hook() {
    wasm.init_panic_hook();
}

/**
 * Initializes the WASM module: installs the panic hook and logs the library version.
 */
export function init_wasm() {
    wasm.init_wasm();
}

/**
 * Logs the library name and version to the browser console.
 */
export function print_version() {
    wasm.print_version();
}

function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_83742b46f01ce22d: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_String_8564e559799eccda: function(arg0, arg1) {
            const ret = String(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_6ddd609b62940d55: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_debug_4b9b1a2d5972be57: function(arg0) {
            console.debug(arg0);
        },
        __wbg_error_8d9a8e04cd1d3588: function(arg0) {
            console.error(arg0);
        },
        __wbg_error_a6fa202b58aa1cd3: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_getRandomValues_3f44b700395062e5: function() { return handleError(function (arg0, arg1) {
            globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_info_7d4e223bb1a7e671: function(arg0) {
            console.info(arg0);
        },
        __wbg_log_524eedafa26daa59: function(arg0) {
            console.log(arg0);
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_a70fbab9066b301f: function() {
            const ret = new Array();
            return ret;
        },
        __wbg_new_ab79df5bd7c26067: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_set_282384002438957f: function(arg0, arg1, arg2) {
            arg0[arg1 >>> 0] = arg2;
        },
        __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
            arg0[arg1] = arg2;
        },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg_warn_69424c2d92a2fa73: function(arg0) {
            console.warn(arg0);
        },
        __wbindgen_cast_0000000000000001: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_cast_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_cast_0000000000000003: function(arg0) {
            // Cast intrinsic for `U64 -> Externref`.
            const ret = BigInt.asUintN(64, arg0);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./webarkitlib_wasm_bg.js": import0,
    };
}

const WasmARHandleFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmarhandle_free(ptr >>> 0, 1));
const WasmKpmHandleFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmkpmhandle_free(ptr >>> 0, 1));
const WasmNFTHandleFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmnfthandle_free(ptr >>> 0, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(ptr, len);
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasm;
function __wbg_finalize_init(instance, module) {
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = module.ok && expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('webarkitlib_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };

//! Cache referensi JNI global untuk Android.
//!
//! Implementasi ditulis sendiri untuk modifikasi pribadi ini: modul aslinya
//! tidak dipublikasikan di repo upstream (ada di .gitignore mereka), jadi
//! file ini menyediakan API yang sama seperti yang dipakai kode lain:
//! menyimpan ClassLoader dan class MainActivity sebagai global ref, lalu
//! mengambilnya kembali dari thread mana pun.

use jni::objects::{GlobalRef, JClass};
use std::sync::OnceLock;

static CLASS_LOADER: OnceLock<GlobalRef> = OnceLock::new();
static MAIN_ACTIVITY_CLASS: OnceLock<GlobalRef> = OnceLock::new();

/// Simpan ClassLoader aplikasi. Hanya panggilan pertama yang berlaku.
pub fn set_class_loader(class_loader: GlobalRef) -> Result<(), GlobalRef> {
    CLASS_LOADER.set(class_loader)
}

/// Simpan class MainActivity. Hanya panggilan pertama yang berlaku.
pub fn set_main_activity_class(main_activity_class: GlobalRef) -> Result<(), GlobalRef> {
    MAIN_ACTIVITY_CLASS.set(main_activity_class)
}

/// Ambil ClassLoader yang tersimpan, bila sudah diinisialisasi.
#[allow(dead_code)]
pub fn get_class_loader() -> Option<GlobalRef> {
    CLASS_LOADER.get().cloned()
}

/// Ambil class MainActivity yang tersimpan, bila sudah diinisialisasi.
///
/// Aman memakai lifetime `'static`: referensinya adalah JNI global ref yang
/// disimpan di `OnceLock` dan tidak pernah dibebaskan selama proses hidup.
pub fn get_main_activity_jclass() -> Option<JClass<'static>> {
    MAIN_ACTIVITY_CLASS
        .get()
        .map(|global| unsafe { JClass::from_raw(global.as_raw()) })
}

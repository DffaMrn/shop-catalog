# PokeDex App — Pertemuan Praktikum

Aplikasi PokeDex berbasis React Native + Expo yang menampilkan daftar Pokémon dari PokeAPI serta mendemonstrasikan penggunaan React Hooks, REST API, infinite scroll, pull to refresh, pencarian, dan modal detail.

## Fitur

* Menampilkan daftar Pokémon dari PokeAPI
* Pencarian Pokémon berdasarkan nama atau nomor
* Infinite Scroll (Load More)
* Pull to Refresh
* Detail Pokémon dalam Modal
* Menampilkan statistik, tipe, kemampuan, tinggi, dan berat Pokémon
* Menambahkan dan menghapus Pokémon dari daftar favorit
* Loading, Error, Empty State, dan Success State
* Menggunakan warna berbeda untuk setiap tipe Pokémon

## Konsep yang Dipakai

* useState untuk manajemen state aplikasi
* useEffect untuk mengambil data saat aplikasi pertama dijalankan
* useCallback untuk optimasi fungsi fetch
* useRef dan AbortController untuk membatalkan request sebelumnya
* Fetch API untuk mengambil data dari PokeAPI
* FlatList untuk menampilkan daftar Pokémon
* Modal untuk menampilkan detail Pokémon
* RefreshControl untuk fitur Pull to Refresh
* Infinite Scroll menggunakan onEndReached
* Conditional Rendering untuk Loading, Error, Empty, dan Success State

## API

* PokeAPI
* Endpoint:

  * https://pokeapi.co/api/v2/pokemon

## Cara Menjalankan

1. npm install
2. npx expo start
3. Scan QR Code menggunakan Expo Go atau jalankan pada Android Emulator

## Link

* Expo Snack: https://snack.expo.dev/@itamgosong/5e9c02

## Screenshot

![Home](assets/home.PNG)

![Search](assets/search.PNG)

![Detail Pokemon](assets/detail.PNG)


## Author
Daffa Miftahur Rahman Nasution
243303621209
Universitas Prima Indonesia

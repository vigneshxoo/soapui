import { InventoryManagement_Nav } from "../navconfig/navConfig";
import { Header } from "../Header";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../Sidebar";
import { useSearch } from "@/context/SearchContext";
export function InventoryManagemntLayout() {
    const { searchValue, setSearchValue } = useSearch()
    console.log(searchValue)
    return (
        <>
            <Header navItems={InventoryManagement_Nav} searchValues={setSearchValue} />
            <Sidebar navItems={InventoryManagement_Nav} />
            <Outlet />
        </>
    );
}
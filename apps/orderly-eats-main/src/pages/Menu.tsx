import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Loader2 } from 'lucide-react';
import { menuApi, MenuItem, Category } from '@/lib/api/rest'; // Added Category type
import { graphqlApi } from '@/lib/api/graphql';
import { MenuCard } from '@/components/menu/MenuCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

const Menu = () => {
  // Data State
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']); // State for dynamic categories
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searching, setSearching] = useState(false);

  // --- 1. Fetch Data on Mount ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Run fetches in parallel for better performance
        const [menuData, categoryData] = await Promise.all([
          menuApi.getItems(),
          menuApi.getCategories()
        ]);

        setItems(menuData);
        setFilteredItems(menuData);

        // Extract category names and add 'All' to the start
        const categoryNames = ['All', ...categoryData.map(c => c.name)];
        setCategories(categoryNames);

      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast({
          title: "Connection Error",
          description: "Could not load menu data. Please check if the backend is running.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- 2. Search & Filter Logic ---
  useEffect(() => {
    const applyFilters = async () => {
      setSearching(true);
      
      let results = [...items];

      // A. Apply Search (GraphQL or Local)
      if (searchTerm.trim()) {
        try {
          // Try GraphQL search first
          const searchResults = await graphqlApi.searchMenu(searchTerm);
          // Note: GraphQL returns specific structure, we ensure it matches MenuItem
          results = searchResults as MenuItem[]; 
        } catch (error) {
          // Fallback to local filtering if GraphQL fails
          console.warn("GraphQL search failed, using local filter");
          results = items.filter(
            (item) =>
              item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.description.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
      }

      // B. Apply Category Filter
      // We check item.category?.name because backend returns a nested object now
      if (selectedCategory !== 'All') {
        results = results.filter((item) => item.category?.name === selectedCategory);
      }

      setFilteredItems(results);
      setSearching(false);
    };

    const debounce = setTimeout(applyFilters, 300);
    return () => clearTimeout(debounce);
  }, [searchTerm, selectedCategory, items]);

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold text-foreground">Menu</h1>
        <p className="mt-2 text-muted-foreground">
          Discover our exquisite selection of dishes
        </p>
      </motion.div>

      {/* Search & Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search menu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          {searching && (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>

        {/* Dynamic Category Buttons */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'gold' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </motion.div>

      {/* Menu Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-shimmer aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, index) => (
            <MenuCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <Filter className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
            No items found
          </h3>
          <p className="mt-2 text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Menu;
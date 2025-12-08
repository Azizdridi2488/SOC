import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, ChefHat, Loader2, FolderPlus, UtensilsCrossed, Trash2 } from 'lucide-react';
import { menuApi, MenuItemCreate, CategoryCreate, Category } from '@/lib/api/rest';
import { grpcApi } from '@/lib/api/grpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Admin = () => {
  const [activeTab, setActiveTab] = useState<'menu' | 'category' | 'kitchen'>('menu');
  
  // Data State
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Menu Item Form
  const [menuItem, setMenuItem] = useState<MenuItemCreate>({
    name: '',
    description: '',
    price: 0,
    category_id: 0, // Will default to first fetched category
    image_url: '',
  });
  const [menuLoading, setMenuLoading] = useState(false);

  // Category Form
  const [category, setCategory] = useState<CategoryCreate>({
    name: '',
    description: '',
  });
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Kitchen Update Form
  const [kitchenOrder, setKitchenOrder] = useState({ orderId: '', status: '' });
  const [kitchenLoading, setKitchenLoading] = useState(false);

  // --- 1. Load Categories on Mount ---
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await menuApi.getCategories();
      setCategories(data);
      // Auto-select first category if none selected
      if (data.length > 0 && menuItem.category_id === 0) {
        setMenuItem(prev => ({ ...prev, category_id: data[0].id }));
      }
    } catch (error) {
      console.error('Failed to load categories', error);
      toast({
        title: 'Error',
        description: 'Could not load categories from server.',
        variant: 'destructive',
      });
    }
  };

  // --- Handlers ---

  const handleCreateMenuItem = async () => {
    if (!menuItem.name || !menuItem.price || !menuItem.category_id) {
      toast({
        title: 'Missing fields',
        description: 'Please ensure name, price, and category are selected.',
        variant: 'destructive',
      });
      return;
    }

    setMenuLoading(true);
    try {
      await menuApi.createItem(menuItem);
      toast({
        title: 'Success',
        description: `${menuItem.name} has been added to the menu.`,
      });
      // Reset form
      setMenuItem({ 
        name: '', 
        description: '', 
        price: 0, 
        category_id: categories[0]?.id || 0, 
        image_url: '' 
      });
    } catch (error: any) {
      console.error('Failed to create menu item:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to create item.',
        variant: 'destructive',
      });
    } finally {
      setMenuLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!category.name) {
      toast({
        title: 'Missing name',
        description: 'Please enter a category name.',
        variant: 'destructive',
      });
      return;
    }

    setCategoryLoading(true);
    try {
      await menuApi.createCategory(category);
      toast({
        title: 'Success',
        description: `${category.name} category created.`,
      });
      setCategory({ name: '', description: '' });
      loadCategories(); // Refresh list
    } catch (error: any) {
      console.error('Failed to create category:', error);
      toast({
        title: 'Error',
        description: 'Failed to create category.',
        variant: 'destructive',
      });
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure? This might fail if items are linked to this category.')) return;
    try {
      await menuApi.deleteCategory(id);
      toast({ title: 'Deleted', description: 'Category removed.' });
      loadCategories();
    } catch (error) {
       toast({ title: 'Error', description: 'Could not delete category.', variant: 'destructive' });
    }
  };

  const handleKitchenUpdate = async () => {
    if (!kitchenOrder.orderId || !kitchenOrder.status) return;

    setKitchenLoading(true);
    try {
      const result = await grpcApi.kitchenUpdate({
        orderId: parseInt(kitchenOrder.orderId),
        status: kitchenOrder.status,
      });
      toast({
        title: 'Kitchen Updated',
        description: result.message,
      });
      setKitchenOrder({ orderId: '', status: '' });
    } catch (error) {
      toast({
        title: 'Connection Error',
        description: 'Ensure gRPC proxy is running.',
        variant: 'destructive',
      });
    } finally {
      setKitchenLoading(false);
    }
  };

  const tabs = [
    { id: 'menu', label: 'Add Menu Item', icon: UtensilsCrossed },
    { id: 'category', label: 'Categories', icon: FolderPlus },
    { id: 'kitchen', label: 'Kitchen Control', icon: ChefHat },
  ];

  return (
    <div className="min-h-screen p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your restaurant's menu, categories, and kitchen operations
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8 flex flex-wrap gap-2"
      >
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'gold' : 'outline'}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
          >
            <tab.icon className="h-4 w-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </motion.div>

      {/* Content */}
      <div className="max-w-2xl">
        {activeTab === 'menu' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
                <UtensilsCrossed className="h-5 w-5 text-gold" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Create Menu Item
                </h3>
                <p className="text-xs text-muted-foreground">Add a new dish to your menu</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Item Name *</label>
                <Input
                  placeholder="e.g., Truffle Risotto"
                  value={menuItem.name}
                  onChange={(e) => setMenuItem({ ...menuItem, name: e.target.value })}
                />
              </div>
              
              {/* Description */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
                <Textarea
                  placeholder="Describe the dish..."
                  value={menuItem.description}
                  onChange={(e) => setMenuItem({ ...menuItem, description: e.target.value })}
                />
              </div>

              {/* Price & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Price *</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={menuItem.price || ''}
                    onChange={(e) => setMenuItem({ ...menuItem, price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Category *</label>
                  <Select
                    value={menuItem.category_id.toString()}
                    onValueChange={(value) => setMenuItem({ ...menuItem, category_id: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.length === 0 ? (
                        <SelectItem value="0" disabled>No categories found</SelectItem>
                      ) : (
                        categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {cat.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Image URL</label>
                <Input
                  placeholder="https://..."
                  value={menuItem.image_url}
                  onChange={(e) => setMenuItem({ ...menuItem, image_url: e.target.value })}
                />
              </div>

              <Button
                variant="gold"
                className="w-full"
                onClick={handleCreateMenuItem}
                disabled={menuLoading || categories.length === 0}
              >
                {menuLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Create Menu Item
              </Button>
              
              {categories.length === 0 && (
                <p className="text-xs text-red-500 text-center">
                  You must create a Category before adding items.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'category' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Create Category Form */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
                  <FolderPlus className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Create Category
                  </h3>
                  <p className="text-xs text-muted-foreground">Add a new menu category</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Category Name *</label>
                  <Input
                    placeholder="e.g., Seafood"
                    value={category.name}
                    onChange={(e) => setCategory({ ...category, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
                  <Textarea
                    placeholder="Describe the category..."
                    value={category.description}
                    onChange={(e) => setCategory({ ...category, description: e.target.value })}
                  />
                </div>
                <Button
                  variant="gold"
                  className="w-full"
                  onClick={handleCreateCategory}
                  disabled={categoryLoading}
                >
                  {categoryLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Create Category
                </Button>
              </div>
            </div>

            {/* List Existing Categories */}
            <div className="rounded-2xl border border-border bg-card p-6">
                <h3 className="mb-4 font-semibold text-foreground">Existing Categories</h3>
                <div className="space-y-2">
                    {categories.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No categories yet.</p>
                    ) : (
                        categories.map((cat) => (
                            <div key={cat.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                                <span className="text-sm font-medium text-foreground">{cat.name}</span>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-8 w-8 p-0 text-red-500 hover:bg-red-500/10 hover:text-red-600"
                                    onClick={() => handleDeleteCategory(cat.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'kitchen' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
             {/* Kitchen content remains the same, just ensured clean status strings */}
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
                <ChefHat className="h-5 w-5 text-gold" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Kitchen Status Update
                </h3>
                <p className="text-xs text-muted-foreground">Send status updates via gRPC</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Order ID *</label>
                <Input
                  type="number"
                  placeholder="1234"
                  value={kitchenOrder.orderId}
                  onChange={(e) => setKitchenOrder({ ...kitchenOrder, orderId: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Status *</label>
                <Select
                  value={kitchenOrder.status}
                  onValueChange={(value) => setKitchenOrder({ ...kitchenOrder, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RECEIVED">Received</SelectItem>
                    <SelectItem value="PREPARING">Preparing</SelectItem>
                    <SelectItem value="READY">Ready</SelectItem>
                    <SelectItem value="DELIVERED">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="gold"
                className="w-full"
                onClick={handleKitchenUpdate}
                disabled={kitchenLoading}
              >
                {kitchenLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChefHat className="h-4 w-4" />}
                Send Kitchen Update
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Admin;